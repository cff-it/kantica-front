import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { useSlideEditor } from '../hooks/use-slide-editor';
import type { SlideImageUpload } from '../hooks/use-slide-image-upload';
import {
  createShapeObject,
  createTextBox,
  getSlideImageRefusal,
  isTextEntry,
  removeSlideObject,
  SLIDE_MAX_OBJECTS,
  SLIDE_OBJECT_NOUNS,
  updateSlideObject,
  type SlideObjectChanges,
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
import { SlideToolbar } from './slide-toolbar';

type SlideEditorProps = {
  // Diapositive choisie, avec son contenu affiché (brouillon compris). Monté
  // à nouveau pour une autre diapositive (`key`) : le choix d'un objet repart
  // de rien.
  slide: MassSlide;
  // Messe de la diapositive : ses images se lisent par elle (KAN-127).
  massUuid: string;
  // Envoi d'une image, tenu par l'espace de travail (KAN-127).
  imageUpload: SlideImageUpload;
};

// Fin des annonces de l'ordre des objets, après le nom de l'objet (« Image
// passée au premier plan. ») : les trois noms sont féminins.
const STACK_ANNOUNCEMENTS: Record<StackChange, string> = {
  front: 'passée au premier plan.',
  forward: "avancée d'un plan.",
  backward: "reculée d'un plan.",
  back: "passée à l'arrière-plan.",
};

// Éditeur de la diapositive choisie (KAN-125) : barre d'outils au-dessus de
// la diapositive. Une zone de texte se choisit d'un clic ou au clavier ; un
// second clic, Entrée ou F2 ouvrent son texte, modifié sur place (retours à la
// ligne compris) ; Échap ou un clic ailleurs le referment. KAN-127 : les
// objets (zones de texte, images, formes) se déplacent et se redimensionnent
// (souris, flèches), et passent devant ou derrière les autres (barre
// d'outils) ; « Image » envoie un fichier de l'appareil, posé au centre de la
// diapositive, et « Forme » y pose un rectangle. Chaque changement passe par
// l'éditeur de l'écran (`useSlideEditor`) : affiché tout de suite, enregistré
// tout seul, annulable.
export function SlideEditor({ slide, massUuid, imageUpload }: SlideEditorProps) {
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
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const textHintId = useId();
  const objectHintId = useId();
  const resizeHintId = useId();
  const selected =
    slide.objects.find((object) => object.id === selectedId) ?? null;
  const full = slide.objects.length >= SLIDE_MAX_OBJECTS;

  const announce = (text: string) =>
    setAnnouncement((previous) => ({ text, tick: !previous.tick }));

  const update = (
    change: (objects: SlideObject[]) => SlideObject[],
    mergeKey: string | null = null,
  ) => editor.update(slide.uuid, change, mergeKey);

  const updateObject = (
    id: string,
    changes: SlideObjectChanges,
    mergeKey: string | null = null,
  ) => update((objects) => updateSlideObject(objects, id, changes), mergeKey);

  // Un objet retiré entre-temps (« Annuler » pendant un geste) ou une place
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
    if (full) {
      return;
    }

    const box = createTextBox(slide.objects);

    update((objects) => [...objects, box]);
    setSelectedId(box.id);
    setEditing({ id: box.id, caret: 'all' });
    announce('Zone de texte ajoutée.');
  };

  // La forme ajoutée est choisie et prend le focus : les flèches la déplacent
  // aussitôt. Un texte ouvert se referme.
  const addShape = () => {
    if (full) {
      return;
    }

    const shape = createShapeObject(slide.objects);

    editor.seal();
    flushSync(() => {
      setEditing(null);
      update((objects) => [...objects, shape]);
      setSelectedId(shape.id);
    });
    announce('Forme ajoutée.');
    focusObject(shape.id);
  };

  // L'image arrive après son envoi, peut-être sur une autre diapositive que
  // celle montrée (l'éditeur de celle-ci a alors disparu, et rien ne change
  // ici). Elle est choisie, sauf pendant la frappe d'un texte, qu'elle
  // n'interrompt pas ; elle prend le focus s'il était dans l'éditeur ou perdu,
  // sans le reprendre ailleurs. Un fichier refusé n'est pas envoyé : la
  // notification le dit.
  const addImage = (file: File) => {
    if (full) {
      return;
    }

    if (!getSlideImageRefusal(file)) {
      announce("Envoi de l'image…");
    }

    void imageUpload.start(slide.uuid, file).then((id) => {
      if (!id) {
        return;
      }

      const active = document.activeElement;

      announce('Image ajoutée.');

      if (isTextEntry(active)) {
        return;
      }

      flushSync(() => setSelectedId(id));

      if (
        !active ||
        active === document.body ||
        rootRef.current?.contains(active)
      ) {
        focusObject(id);
      }
    });
  };

  // Le focus reste dans la diapositive, pour continuer au clavier.
  const remove = (id: string) => {
    const object = slide.objects.find((item) => item.id === id);

    if (!object) {
      return;
    }

    update((objects) => removeSlideObject(objects, id));
    setSelectedId(null);
    setEditing(null);
    announce(`${SLIDE_OBJECT_NOUNS[object.type].name} supprimée.`);
    canvasRef.current?.focus({ preventScroll: true });
  };

  const toggle = (id: string, style: TextStyleToggle) => {
    const object = slide.objects.find((item) => item.id === id);

    if (object?.type === 'text') {
      updateObject(
        id,
        style === 'bold' ? { bold: !object.bold } : { italic: !object.italic },
      );
    }
  };

  // Le texte ouvert se referme. L'objet change de place parmi les objets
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
    announce(
      `${SLIDE_OBJECT_NOUNS[selected.type].name} ${STACK_ANNOUNCEMENTS[change]}`,
    );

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
    <div ref={rootRef} className="space-y-3">
      <SlideToolbar
        object={selected}
        objectsCount={slide.objects.length}
        stackIndex={selected ? slide.objects.indexOf(selected) : -1}
        uploading={imageUpload.slideUuid !== null}
        onAddText={addTextBox}
        onAddImage={addImage}
        onAddShape={addShape}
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
      <div className="relative">
        <SlideEditorCanvas
          slide={slide}
          massUuid={massUuid}
          selectedId={selected?.id ?? null}
          editing={editing}
          textHintId={textHintId}
          objectHintId={objectHintId}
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
        {imageUpload.slideUuid === slide.uuid ? (
          <SlideImageProgress progress={imageUpload.progress} />
        ) : null}
      </div>
      <p id={textHintId} className="sr-only">
        Entrée : modifier le texte. Flèches : déplacer la zone, d'un pixel avec
        Maj. Suppr : supprimer la zone. Échap : la désélectionner.
      </p>
      <p id={objectHintId} className="sr-only">
        Flèches : déplacer l'objet, d'un pixel avec Maj. Suppr : le supprimer.
        Échap : le désélectionner.
      </p>
      <p id={resizeHintId} className="sr-only">
        Flèches droite et gauche : largeur de l'objet ; flèches haut et bas :
        sa hauteur ; d'un pixel avec Maj. Échap : revenir à l'objet.
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement.text}
        {announcement.tick ? ' ' : ''}
      </p>
    </div>
  );
}

// Progression de l'envoi d'une image (KAN-127), posée sur le bas de la
// diapositive qui la recevra : rien ne bouge autour, et elle laisse passer
// clics et gestes à la diapositive.
function SlideImageProgress({ progress }: { progress: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4">
      <div className="w-full max-w-xs space-y-2 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
        <p className="text-base">{`Envoi de l'image : ${progress} %`}</p>
        <div
          role="progressbar"
          aria-label="Envoi de l'image"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
