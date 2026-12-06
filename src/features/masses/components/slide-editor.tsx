import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { useSlideEditor } from '../hooks/use-slide-editor';
import {
  createTextBox,
  removeSlideObject,
  SLIDE_MAX_OBJECTS,
  updateSlideObject,
} from '../slide-editing';
import {
  getSlideRect,
  isSameRect,
  restackSlideObject,
  type SlideRect,
  type StackChange,
} from '../slide-geometry';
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

const STACK_ANNOUNCEMENTS: Record<StackChange, string> = {
  front: 'Zone de texte passée au premier plan.',
  forward: "Zone de texte avancée d'un plan.",
  backward: "Zone de texte reculée d'un plan.",
  back: "Zone de texte passée à l'arrière-plan.",
};

// Éditeur de la diapositive choisie (KAN-125) : barre d'outils au-dessus de
// la diapositive. Une zone de texte se choisit d'un clic ou au clavier ; un
// second clic, Entrée ou F2 ouvrent son texte, modifié sur place (retours à la
// ligne compris) ; Échap ou un clic ailleurs le referment. KAN-127 : les zones
// se déplacent et se redimensionnent (souris, flèches), et passent devant ou
// derrière les autres (barre d'outils). Chaque changement passe par l'éditeur
// de l'écran (`useSlideEditor`) : affiché tout de suite, enregistré tout seul,
// annulable.
export function SlideEditor({ slide }: SlideEditorProps) {
  const editor = useSlideEditor();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{
    id: string;
    caret: TextCaret;
  } | null>(null);
  // `tick` change à chaque annonce : deux annonces identiques de suite
  // (« Avancer » deux fois) sont relues, grâce à une espace insécable ajoutée
  // une fois sur deux.
  const [announcement, setAnnouncement] = useState({ text: '', tick: false });
  const canvasRef = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const resizeHintId = useId();
  const selected =
    slide.objects.find((object) => object.id === selectedId) ?? null;

  const announce = (text: string) =>
    setAnnouncement((previous) => ({ text, tick: !previous.tick }));

  const update = (
    change: (objects: SlideObject[]) => SlideObject[],
    mergeKey: string | null = null,
  ) => editor.update(slide.uuid, change, mergeKey);

  const updateObject = (
    id: string,
    changes: TextBoxChanges | { text: string },
    mergeKey: string | null = null,
  ) => update((objects) => updateSlideObject(objects, id, changes), mergeKey);

  // Une zone retirée entre-temps (« Annuler » pendant un geste) ou une place
  // inchangée ne fait aucune entrée de l'historique.
  const changeRect = (id: string, rect: SlideRect, mergeKey?: string) =>
    update((objects) => {
      const object = objects.find((item) => item.id === id);

      return object && !isSameRect(getSlideRect(object), rect)
        ? updateSlideObject(objects, id, rect)
        : objects;
    }, mergeKey ?? null);

  const focusObject = (id: string) =>
    canvasRef.current
      ?.querySelector<HTMLElement>(`[data-object-id="${CSS.escape(id)}"]`)
      ?.focus({ preventScroll: true });

  const addTextBox = () => {
    if (slide.objects.length >= SLIDE_MAX_OBJECTS) {
      return;
    }

    const box = createTextBox(slide.objects);

    update((objects) => [...objects, box]);
    setSelectedId(box.id);
    setEditing({ id: box.id, caret: 'all' });
    announce('Zone de texte ajoutée.');
  };

  // Le focus reste dans la diapositive, pour continuer au clavier.
  const remove = (id: string) => {
    update((objects) => removeSlideObject(objects, id));
    setSelectedId(null);
    setEditing(null);
    announce('Zone de texte supprimée.');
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

  // Le texte ouvert se referme. La zone change de place parmi les objets
  // dessinés, ce qui lui fait perdre le focus : il lui est rendu s'il était
  // dans la diapositive (bouton de la barre touché à la souris) ; pris au
  // clavier, il reste sur le bouton.
  const restack = (change: StackChange) => {
    if (!selected) {
      return;
    }

    const id = selected.id;
    const refocus =
      canvasRef.current?.contains(document.activeElement) ?? false;

    editor.seal();
    flushSync(() => {
      setEditing(null);
      update((objects) => restackSlideObject(objects, id, change));
    });
    announce(STACK_ANNOUNCEMENTS[change]);

    if (refocus) {
      focusObject(id);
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
    focusObject(id);
  };

  return (
    <div className="space-y-3">
      <SlideTextToolbar
        object={selected}
        objectsCount={slide.objects.length}
        stackIndex={selected ? slide.objects.indexOf(selected) : -1}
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
        onRestack={restack}
        onSeal={editor.seal}
      />
      <SlideEditorCanvas
        slide={slide}
        selectedId={selected?.id ?? null}
        editing={editing}
        hintId={hintId}
        resizeHintId={resizeHintId}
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
        onChangeRect={changeRect}
        onSeal={editor.seal}
        onAnnounce={announce}
      />
      <p id={hintId} className="sr-only">
        Entrée : modifier le texte. Flèches : déplacer la zone, d'un pixel avec
        Maj. Suppr : supprimer la zone. Échap : la désélectionner.
      </p>
      <p id={resizeHintId} className="sr-only">
        Flèches droite et gauche : largeur de la zone ; flèches haut et bas :
        sa hauteur ; d'un pixel avec Maj. Échap : revenir à la zone.
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement.text}
        {announcement.tick ? ' ' : ''}
      </p>
    </div>
  );
}
