import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { useSlideEditor } from '../hooks/use-slide-editor';
import {
  createTextBox,
  removeSlideObject,
  SLIDE_MAX_OBJECTS,
  updateSlideObject,
} from '../slide-editing';
import type { MassSlide, SlideObject } from '../types';
import {
  SlideEditorCanvas,
  type TextCaret,
  type TextStyleToggle,
} from './slide-editor-canvas';
import { SlideTextToolbar, type TextBoxChanges } from './slide-text-toolbar';

type SlideEditorProps = {
  // Diapositive choisie, avec son contenu affiché (brouillon compris). Monté
  // à nouveau pour une autre diapositive (`key`) : le choix d'une zone repart
  // de rien.
  slide: MassSlide;
};

// Éditeur de la diapositive choisie (KAN-125) : barre d'outils au-dessus de
// la diapositive. Une zone de texte se choisit d'un clic ou au clavier ; un
// second clic, Entrée ou F2 ouvrent son texte, modifié sur place (retours à la
// ligne compris) ; Échap ou un clic ailleurs le referment. Chaque changement
// passe par l'éditeur de l'écran (`useSlideEditor`) : affiché tout de suite,
// enregistré tout seul, annulable.
export function SlideEditor({ slide }: SlideEditorProps) {
  const editor = useSlideEditor();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{
    id: string;
    caret: TextCaret;
  } | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const canvasRef = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const selected =
    slide.objects.find((object) => object.id === selectedId) ?? null;

  const update = (
    change: (objects: SlideObject[]) => SlideObject[],
    mergeKey: string | null = null,
  ) => editor.update(slide.uuid, change, mergeKey);

  const updateObject = (
    id: string,
    changes: TextBoxChanges | { text: string },
    mergeKey: string | null = null,
  ) => update((objects) => updateSlideObject(objects, id, changes), mergeKey);

  const addTextBox = () => {
    if (slide.objects.length >= SLIDE_MAX_OBJECTS) {
      return;
    }

    const box = createTextBox(slide.objects);

    update((objects) => [...objects, box]);
    setSelectedId(box.id);
    setEditing({ id: box.id, caret: 'all' });
    setAnnouncement('Zone de texte ajoutée.');
  };

  // Le focus reste dans la diapositive, pour continuer au clavier.
  const remove = (id: string) => {
    update((objects) => removeSlideObject(objects, id));
    setSelectedId(null);
    setEditing(null);
    setAnnouncement('Zone de texte supprimée.');
    canvasRef.current?.focus({ preventScroll: true });
  };

  const toggle = (id: string, style: TextStyleToggle) => {
    const object = slide.objects.find((item) => item.id === id);

    if (object) {
      updateObject(
        id,
        style === 'bold' ? { bold: !object.bold } : { italic: !object.italic },
      );
    }
  };

  // Échap rend le focus à la zone, dessinée de nouveau ; un focus parti
  // ailleurs (clic, Tab) reste où il est.
  const stopEditing = (id: string, refocus: boolean) => {
    // La frappe dans cette zone ne fait qu'une entrée de l'historique.
    editor.seal();

    if (!refocus) {
      setEditing(null);
      return;
    }

    flushSync(() => setEditing(null));
    canvasRef.current
      ?.querySelector<HTMLElement>(`[data-object-id="${CSS.escape(id)}"]`)
      ?.focus({ preventScroll: true });
  };

  return (
    <div className="space-y-3">
      <SlideTextToolbar
        object={selected}
        objectsCount={slide.objects.length}
        onAdd={addTextBox}
        onRemove={() => {
          if (selected) {
            remove(selected.id);
          }
        }}
        onChange={(changes, mergeKey) => {
          if (selected) {
            updateObject(
              selected.id,
              changes,
              mergeKey ? `${mergeKey}:${selected.id}` : null,
            );
          }
        }}
        onSeal={editor.seal}
      />
      <SlideEditorCanvas
        slide={slide}
        selectedId={selected?.id ?? null}
        editing={editing}
        hintId={hintId}
        canvasRef={canvasRef}
        onSelect={setSelectedId}
        onStartEditing={(id, caret) => {
          setSelectedId(id);
          setEditing({ id, caret });
        }}
        onChangeText={(id, text) => updateObject(id, { text }, `text:${id}`)}
        onStopEditing={stopEditing}
        onRemove={remove}
        onToggle={toggle}
      />
      <p id={hintId} className="sr-only">
        Entrée : modifier le texte. Suppr : supprimer la zone. Échap : la
        désélectionner.
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
