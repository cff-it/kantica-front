import {
  Fragment,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from 'react';

import { cn } from '@/lib/utils';

import {
  getSlideObjectName,
  getTextOffsetAt,
  SLIDE_OBJECT_NOUNS,
  SLIDE_TEXT_MAX_LENGTH,
} from '../slide-editing';
import {
  getSlideRect,
  getSnapLines,
  isSameRect,
  moveRect,
  NO_GUIDES,
  NUDGE_FINE_STEP,
  NUDGE_STEP,
  RESIZE_HANDLES,
  resizeRect,
  SLIDE_HEIGHT,
  SLIDE_WIDTH,
  snapMovedRect,
  snapResizedRect,
  type ResizeHandle,
  type SlideGuides,
  type SlideRect,
  type SnapLines,
} from '../slide-geometry';
import {
  getSlideBoxStyle,
  getSlideShapeStyle,
  getSlideTextStyle,
  SLIDE_TEXT_CLASS,
  toSlideLength,
} from '../slides';
import type { MassSlide, SlideObject, SlideTextObject } from '../types';
import { SlideFrame, SlideImageContent } from './slide-view';

// Place du curseur à l'ouverture du texte : un décalage dans le texte, la fin,
// ou tout le texte choisi (nouvelle zone : la frappe remplace « Texte »).
export type TextCaret = number | 'end' | 'all';

export type TextStyleToggle = 'bold' | 'italic';

type SlideEditorCanvasProps = {
  slide: MassSlide;
  // Messe de la diapositive : ses images se lisent par elle (KAN-127).
  massUuid: string;
  selectedId: string | null;
  editing: { id: string; caret: TextCaret } | null;
  // Consignes pour un lecteur d'écran (`aria-describedby`) : celle des zones
  // de texte, celle des images et des formes, celle de la poignée de
  // redimensionnement.
  textHintId: string;
  objectHintId: string;
  resizeHintId: string;
  canvasRef: Ref<HTMLDivElement>;
  onSelect: (id: string | null) => void;
  onStartEditing: (id: string, caret: TextCaret) => void;
  onChangeText: (id: string, text: string) => void;
  onStopEditing: (id: string, refocus: boolean) => void;
  onRemove: (id: string) => void;
  onToggle: (id: string, style: TextStyleToggle) => void;
  // Place et taille d'un objet ; `mergeKey` pour une suite de flèches, qui ne
  // fait qu'une entrée de l'historique jusqu'à `onSeal`.
  onChangeRect: (id: string, rect: SlideRect, mergeKey?: string) => void;
  onSeal: () => void;
  // Annonce pour un lecteur d'écran : place ou taille d'un objet changée aux
  // flèches ou par un geste, ou limite atteinte.
  onAnnounce: (text: string) => void;
};

// Distance, en pixels de l'écran, au-delà de laquelle un appui devient un
// geste : en deçà, c'est un clic (choisir la zone, ouvrir son texte).
const GESTURE_THRESHOLD_PX = 4;

const EDGE_ANNOUNCEMENT = 'Bord de la diapositive atteint.';
const MIN_SIZE_ANNOUNCEMENT = 'Taille minimale atteinte.';

// Sujet des annonces de place et de taille : « Zone à 90 pixels… », « Image
// de 320 pixels sur 180. ».
const PLACE_NOUNS: Record<SlideObject['type'], string> = {
  text: 'Zone',
  image: 'Image',
  shape: 'Forme',
};

// Place ou taille d'un objet après une flèche ou un geste, pour un lecteur
// d'écran.
function getPlaceAnnouncement(
  type: SlideObject['type'],
  rect: SlideRect,
): string {
  return `${PLACE_NOUNS[type]} à ${rect.x} pixels de la gauche, ${rect.y} du haut.`;
}

function getSizeAnnouncement(
  type: SlideObject['type'],
  rect: SlideRect,
): string {
  return `${PLACE_NOUNS[type]} de ${rect.width} pixels sur ${rect.height}.`;
}

// Geste de la souris (ou du doigt) sur un objet : déplacement, ou
// redimensionnement par une poignée (`handle`).
type Gesture = {
  pointerId: number;
  id: string;
  type: SlideObject['type'];
  handle: ResizeHandle | null;
  startX: number;
  startY: number;
  // Pixels de la diapositive par pixel de l'écran.
  scale: number;
  start: SlideRect;
  lines: SnapLines;
  // Seuil franchi : l'objet suit le pointeur.
  started: boolean;
  current: SlideRect;
};

// Objet tel qu'il suit le geste, et repères où il s'est calé : affichés
// seulement, enregistrés au relâchement.
type GesturePreview = {
  id: string;
  handle: ResizeHandle | null;
  rect: SlideRect;
  guides: SlideGuides;
};

const HANDLE_CURSORS: Record<ResizeHandle, string> = {
  nw: 'cursor-nwse-resize',
  n: 'cursor-ns-resize',
  ne: 'cursor-nesw-resize',
  e: 'cursor-ew-resize',
  se: 'cursor-nwse-resize',
  s: 'cursor-ns-resize',
  sw: 'cursor-nesw-resize',
  w: 'cursor-ew-resize',
};

const HANDLE_PLACES: Record<ResizeHandle, string> = {
  nw: 'top-0 left-0',
  n: 'top-0 left-1/2',
  ne: 'top-0 left-full',
  e: 'top-1/2 left-full',
  se: 'top-full left-full',
  s: 'top-full left-1/2',
  sw: 'top-full left-0',
  w: 'top-1/2 left-0',
};

// Poignée de 12 px, centrée sur son coin ou son côté ; sa zone de prise
// (`before`) mesure 32 px.
const HANDLE_CLASS =
  'pointer-events-auto absolute size-3 -translate-x-1/2 -translate-y-1/2 touch-none rounded-[3px] border-2 border-slide-label bg-slide-foreground outline-none before:absolute before:-inset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slide-foreground focus-visible:outline-solid';

// Garde le focus sur la zone quand on prend une poignée à la souris.
const keepFocus = (event: { preventDefault: () => void }) =>
  event.preventDefault();

// Gras ou italique au clavier (Ctrl ou ⌘ + B, I), sur une zone choisie ou
// pendant la frappe.
function getStyleShortcut(event: ReactKeyboardEvent): TextStyleToggle | null {
  if (event.altKey || event.shiftKey || !(event.metaKey || event.ctrlKey)) {
    return null;
  }

  const key = event.key.toLowerCase();

  return key === 'b' ? 'bold' : key === 'i' ? 'italic' : null;
}

function getArrowDirection(key: string): [number, number] | null {
  switch (key) {
    case 'ArrowLeft':
      return [-1, 0];
    case 'ArrowRight':
      return [1, 0];
    case 'ArrowUp':
      return [0, -1];
    case 'ArrowDown':
      return [0, 1];
    default:
      return null;
  }
}

// Décalage d'une flèche du clavier, en pixels de la diapositive : 10, ou 1
// avec Maj. `null` hors des flèches, et avec Alt, Ctrl ou ⌘ (laissés au
// navigateur).
function getArrowDelta(event: ReactKeyboardEvent): [number, number] | null {
  const direction = getArrowDirection(event.key);

  if (!direction || event.altKey || event.ctrlKey || event.metaKey) {
    return null;
  }

  const step = event.shiftKey ? NUDGE_FINE_STEP : NUDGE_STEP;

  return [direction[0] * step, direction[1] * step];
}

// Place de l'objet pour un geste de (dx, dy) pixels de la diapositive, calée
// sur les repères ; sans calage avec Alt.
function getGestureRect(
  gesture: Gesture,
  dx: number,
  dy: number,
  snap: boolean,
): { rect: SlideRect; guides: SlideGuides } {
  if (gesture.handle) {
    const rect = resizeRect(gesture.start, gesture.handle, dx, dy);

    return snap
      ? snapResizedRect(rect, gesture.handle, gesture.lines)
      : { rect, guides: NO_GUIDES };
  }

  const rect = moveRect(gesture.start, dx, dy);

  return snap
    ? snapMovedRect(rect, gesture.lines)
    : { rect, guides: NO_GUIDES };
}

// Diapositive choisie dans l'éditeur (KAN-125), dessinée comme `SlideView`
// (mêmes mesures, mêmes styles) : chaque objet se choisit (clic, Tab) ; une
// zone de texte s'ouvre ensuite (second clic au point touché, Entrée) pour
// modifier son texte sur place. Un clic à côté des objets retire le choix.
// KAN-127 : un objet (zone de texte, image, forme) se déplace en le tirant,
// ou aux flèches du clavier ; l'objet choisi a huit poignées pour le
// redimensionner. Pendant un geste, l'objet se cale sur les bords et les
// milieux de la diapositive et des autres objets (repères en pointillés ; Alt
// les retire), Échap l'annule ; il n'est enregistré qu'au relâchement, en une
// entrée de l'historique.
export function SlideEditorCanvas({
  slide,
  massUuid,
  selectedId,
  editing,
  textHintId,
  objectHintId,
  resizeHintId,
  canvasRef,
  onSelect,
  onStartEditing,
  onChangeText,
  onStopEditing,
  onRemove,
  onToggle,
  onChangeRect,
  onSeal,
  onAnnounce,
}: SlideEditorCanvasProps) {
  const gestureRef = useRef<Gesture | null>(null);
  // Un geste vient de finir : le clic qui suit le relâchement ne choisit ni
  // n'ouvre rien.
  const suppressClickRef = useRef(false);
  const [pointerId, setPointerId] = useState<number | null>(null);
  const [preview, setPreview] = useState<GesturePreview | null>(null);

  const startGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    suppressClickRef.current = false;

    if (event.target === event.currentTarget) {
      onSelect(null);
      return;
    }

    if (
      !event.isPrimary ||
      event.button !== 0 ||
      !(event.target instanceof Element)
    ) {
      return;
    }

    const handleElement = event.target.closest<HTMLElement>(
      '[data-resize-handle]',
    );
    const id = handleElement
      ? handleElement.dataset.handleFor
      : event.target.closest<HTMLElement>('[data-object-id]')?.dataset
          .objectId;
    const object = slide.objects.find((item) => item.id === id);

    if (!object) {
      return;
    }

    const start = getSlideRect(object);
    const width = event.currentTarget.getBoundingClientRect().width;

    onSelect(object.id);
    gestureRef.current = {
      pointerId: event.pointerId,
      id: object.id,
      type: object.type,
      handle:
        (handleElement?.dataset.resizeHandle as ResizeHandle | undefined) ??
        null,
      startX: event.clientX,
      startY: event.clientY,
      scale: width > 0 ? SLIDE_WIDTH / width : 1,
      start,
      lines: getSnapLines(slide.objects, object.id),
      started: false,
      current: start,
    };
    setPreview(null);
    setPointerId(event.pointerId);
  };

  const followPointer = useEffectEvent((event: PointerEvent) => {
    const gesture = gestureRef.current;

    if (!gesture || event.pointerId !== gesture.pointerId) {
      return;
    }

    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;

    if (!gesture.started && Math.hypot(dx, dy) < GESTURE_THRESHOLD_PX) {
      return;
    }

    const { rect, guides } = getGestureRect(
      gesture,
      dx * gesture.scale,
      dy * gesture.scale,
      !event.altKey,
    );

    suppressClickRef.current = true;
    gestureRef.current = { ...gesture, started: true, current: rect };
    setPreview({ id: gesture.id, handle: gesture.handle, rect, guides });
  });

  // `commit` : relâchement (l'objet garde sa place, annoncée) ; sinon Échap ou
  // geste interrompu par le navigateur (l'objet revient à sa place).
  const endGesture = useEffectEvent(
    (event: PointerEvent | null, commit: boolean) => {
      const gesture = gestureRef.current;

      if (!gesture || (event && event.pointerId !== gesture.pointerId)) {
        return;
      }

      gestureRef.current = null;
      setPointerId(null);
      setPreview(null);

      if (
        commit &&
        gesture.started &&
        !isSameRect(gesture.current, gesture.start)
      ) {
        onChangeRect(gesture.id, gesture.current);
        onAnnounce(
          gesture.handle
            ? getSizeAnnouncement(gesture.type, gesture.current)
            : getPlaceAnnouncement(gesture.type, gesture.current),
        );
      }
    },
  );

  // Le geste suit le pointeur dans toute la page, même hors de la
  // diapositive.
  useEffect(() => {
    if (pointerId === null) {
      return;
    }

    const move = (event: PointerEvent) => {
      // Bouton lâché sans que la page reçoive le relâchement (hors de la
      // fenêtre) : le geste s'arrête au mouvement suivant.
      if ((event.buttons & 1) === 0) {
        endGesture(event, true);
      } else {
        followPointer(event);
      }
    };
    const up = (event: PointerEvent) => endGesture(event, true);
    const cancel = (event: PointerEvent) => endGesture(event, false);
    // Échap annule le geste avant que la zone ne le prenne pour elle (retirer
    // le choix).
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && gestureRef.current?.started) {
        event.preventDefault();
        event.stopPropagation();
        endGesture(null, false);
      }
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', escape, true);

    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', escape, true);
    };
  }, [pointerId]);

  // Flèches sur l'objet choisi : une suite d'appuis (touche tenue) ne fait
  // qu'une entrée de l'historique, close au relâchement de la touche. Chaque
  // appui annonce la nouvelle place, ou le bord atteint (revue de la PR).
  const nudge = (object: SlideObject, dx: number, dy: number) => {
    if (gestureRef.current?.started) {
      return;
    }

    const start = getSlideRect(object);
    const rect = moveRect(start, dx, dy);

    if (isSameRect(rect, start)) {
      onAnnounce(EDGE_ANNOUNCEMENT);
      return;
    }

    onChangeRect(object.id, rect, `move:${object.id}`);
    onAnnounce(getPlaceAnnouncement(object.type, rect));
  };

  // Flèches sur la poignée du coin bas droit : largeur et hauteur, annoncées
  // comme la place.
  const resizeBy = (object: SlideObject, dx: number, dy: number) => {
    if (gestureRef.current?.started) {
      return;
    }

    const start = getSlideRect(object);
    const rect = resizeRect(start, 'se', dx, dy);

    if (isSameRect(rect, start)) {
      onAnnounce(dx + dy > 0 ? EDGE_ANNOUNCEMENT : MIN_SIZE_ANNOUNCEMENT);
      return;
    }

    onChangeRect(object.id, rect, `resize:${object.id}`);
    onAnnounce(getSizeAnnouncement(object.type, rect));
  };

  const gestureCursor = preview
    ? preview.handle
      ? HANDLE_CURSORS[preview.handle]
      : 'cursor-move'
    : null;

  return (
    <SlideFrame
      ref={canvasRef}
      role="group"
      aria-label="Objets de la diapositive"
      tabIndex={-1}
      data-slide-canvas
      onPointerDown={startGesture}
      onClickCapture={(event) => {
        if (suppressClickRef.current) {
          suppressClickRef.current = false;
          event.stopPropagation();
        }
      }}
      className={cn(
        'rounded-xl shadow-lg shadow-slide/25 outline-none select-none',
        // Pendant un geste, le curseur du geste partout sur la diapositive.
        gestureCursor && ['**:cursor-[inherit]', gestureCursor],
      )}
    >
      {slide.objects.map((object, index) => {
        if (object.type === 'text' && editing?.id === object.id) {
          return (
            <SlideTextField
              key={object.id}
              object={object}
              caret={editing.caret}
              onChange={(text) => onChangeText(object.id, text)}
              onDone={(refocus) => onStopEditing(object.id, refocus)}
              onToggle={(style) => onToggle(object.id, style)}
            />
          );
        }

        const shown =
          preview?.id === object.id ? { ...object, ...preview.rect } : object;
        const selected = object.id === selectedId;

        return (
          <Fragment key={object.id}>
            <SlideObjectBox
              object={shown}
              massUuid={massUuid}
              position={index + 1}
              selected={selected}
              hintId={object.type === 'text' ? textHintId : objectHintId}
              onSelect={() => onSelect(object.id)}
              onDeselect={() => onSelect(null)}
              onEdit={(caret) => onStartEditing(object.id, caret)}
              onRemove={() => onRemove(object.id)}
              onToggle={(style) => onToggle(object.id, style)}
              onNudge={(dx, dy) => nudge(object, dx, dy)}
              onSeal={onSeal}
            />
            {selected ? (
              <SlideObjectHandles
                object={shown}
                resizeHintId={resizeHintId}
                onResize={(dx, dy) => resizeBy(object, dx, dy)}
                onSeal={onSeal}
              />
            ) : null}
          </Fragment>
        );
      })}
      {preview ? <SlideGuideLines guides={preview.guides} /> : null}
    </SlideFrame>
  );
}

type SlideObjectBoxProps = {
  object: SlideObject;
  massUuid: string;
  position: number;
  selected: boolean;
  hintId: string;
  onSelect: () => void;
  onDeselect: () => void;
  onEdit: (caret: TextCaret) => void;
  onRemove: () => void;
  onToggle: (style: TextStyleToggle) => void;
  onNudge: (dx: number, dy: number) => void;
  onSeal: () => void;
};

// Style propre à un type d'objet, en plus de sa place : texte, remplissage
// d'une forme ; une image remplit son cadre (`SlideImageContent`).
function getObjectStyle(object: SlideObject) {
  switch (object.type) {
    case 'text':
      return getSlideTextStyle(object);
    case 'shape':
      return getSlideShapeStyle(object);
    case 'image':
      return undefined;
  }
}

// Objet dessiné, qu'on choisit : un premier clic (ou le focus du clavier) le
// choisit ; tiré, il se déplace (geste suivi par le canevas). Au clavier : les
// flèches le déplacent, Suppr ou Retour arrière le retire, Échap retire le
// choix. Une zone de texte s'ouvre en plus par un clic quand elle est déjà
// choisie (au point touché), par Entrée ou F2 ; Ctrl ou ⌘ + B et I y mettent
// le gras et l'italique.
function SlideObjectBox({
  object,
  massUuid,
  position,
  selected,
  hintId,
  onSelect,
  onDeselect,
  onEdit,
  onRemove,
  onToggle,
  onNudge,
  onSeal,
}: SlideObjectBoxProps) {
  // Choisi avant ce clic ? Le focus pris à l'appui le choisit déjà : sans ce
  // relevé, le premier clic ouvrirait le texte.
  const selectedOnPress = useRef(false);
  const isText = object.type === 'text';
  // Image introuvable : son texte, sous le nom de l'objet, n'est lu que cité
  // dans la description (un identifiant absent de la page est ignoré).
  const missingTextId = useId();

  return (
    <div
      role="button"
      tabIndex={0}
      data-object-id={object.id}
      aria-label={getSlideObjectName(object, position)}
      aria-current={selected || undefined}
      aria-describedby={
        object.type === 'image' ? `${missingTextId} ${hintId}` : hintId
      }
      onPointerDown={() => {
        selectedOnPress.current = selected;
      }}
      onFocus={onSelect}
      onClick={(event) => {
        if (!selectedOnPress.current) {
          onSelect();
          return;
        }

        if (isText) {
          onEdit(
            getTextOffsetAt(
              event.currentTarget,
              event.clientX,
              event.clientY,
            ) ?? 'end',
          );
        }
      }}
      onKeyDown={(event) => {
        const style = isText ? getStyleShortcut(event) : null;
        const delta = getArrowDelta(event);

        if (style) {
          event.preventDefault();
          onToggle(style);
        } else if (delta) {
          event.preventDefault();
          onNudge(...delta);
        } else if (isText && (event.key === 'Enter' || event.key === 'F2')) {
          event.preventDefault();
          onEdit('end');
        } else if (event.key === 'Delete' || event.key === 'Backspace') {
          event.preventDefault();
          onRemove();
        } else if (event.key === 'Escape' && selected) {
          event.preventDefault();
          onDeselect();
        }
      }}
      onKeyUp={(event) => {
        if (getArrowDirection(event.key)) {
          onSeal();
        }
      }}
      className={cn(
        'absolute touch-none outline-offset-2',
        isText && SLIDE_TEXT_CLASS,
        selected
          ? [
              'outline-2 outline-slide-label',
              isText ? 'cursor-text' : 'cursor-move',
            ]
          : 'cursor-move hover:outline-1 hover:outline-slide-foreground/60 hover:outline-dashed',
      )}
      style={{ ...getSlideBoxStyle(object), ...getObjectStyle(object) }}
    >
      {object.type === 'text' ? (
        object.text
      ) : object.type === 'image' ? (
        <SlideImageContent
          massUuid={massUuid}
          imageUuid={object.image}
          missingTextId={missingTextId}
        />
      ) : null}
    </div>
  );
}

type SlideObjectHandlesProps = {
  object: SlideObject;
  resizeHintId: string;
  onResize: (dx: number, dy: number) => void;
  onSeal: () => void;
};

// Poignées de l'objet choisi, aux quatre coins et au milieu des côtés, à
// tirer à la souris. Celle du coin bas droit se prend aussi au clavier (Tab
// depuis l'objet) : les flèches changent la largeur et la hauteur, Échap
// rend le focus à l'objet. Au-dessus de tous les objets ; au bord de la
// diapositive, la moitié d'une poignée est coupée.
function SlideObjectHandles({
  object,
  resizeHintId,
  onResize,
  onSeal,
}: SlideObjectHandlesProps) {
  return (
    <div
      className="pointer-events-none absolute z-10"
      style={getSlideBoxStyle(object)}
    >
      {RESIZE_HANDLES.map((handle) => {
        const className = cn(
          HANDLE_CLASS,
          HANDLE_PLACES[handle],
          HANDLE_CURSORS[handle],
        );

        return handle === 'se' ? (
          <div
            key={handle}
            role="button"
            tabIndex={0}
            aria-label={`Redimensionner ${SLIDE_OBJECT_NOUNS[object.type].the}`}
            aria-describedby={resizeHintId}
            data-resize-handle={handle}
            data-handle-for={object.id}
            onMouseDown={keepFocus}
            onKeyDown={(event) => {
              const delta = getArrowDelta(event);

              if (delta) {
                event.preventDefault();
                onResize(...delta);
              } else if (event.key === 'Escape') {
                event.preventDefault();
                event.currentTarget
                  .closest('[data-slide-canvas]')
                  ?.querySelector<HTMLElement>(
                    `[data-object-id="${CSS.escape(object.id)}"]`,
                  )
                  ?.focus({ preventScroll: true });
              }
            }}
            onKeyUp={(event) => {
              if (getArrowDirection(event.key)) {
                onSeal();
              }
            }}
            className={className}
          />
        ) : (
          <span
            key={handle}
            aria-hidden
            data-resize-handle={handle}
            data-handle-for={object.id}
            onMouseDown={keepFocus}
            className={className}
          />
        );
      })}
    </div>
  );
}

// Repères d'alignement d'un geste : lignes en pointillés sur toute la
// diapositive, là où l'objet s'est calé. Une ligne au bord droit ou bas est
// posée à l'intérieur.
function SlideGuideLines({ guides }: { guides: SlideGuides }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
      {guides.vertical.map((x) => (
        <span
          key={`x-${x}`}
          className="absolute inset-y-0 border-l border-dashed border-brand-red"
          style={x >= SLIDE_WIDTH ? { right: 0 } : { left: toSlideLength(x) }}
        />
      ))}
      {guides.horizontal.map((y) => (
        <span
          key={`y-${y}`}
          className="absolute inset-x-0 border-t border-dashed border-brand-red"
          style={
            y >= SLIDE_HEIGHT ? { bottom: 0 } : { top: toSlideLength(y) }
          }
        />
      ))}
    </div>
  );
}

type SlideTextFieldProps = {
  object: SlideTextObject;
  caret: TextCaret;
  onChange: (text: string) => void;
  // `refocus` : rendre le focus à la zone (Échap) ; un clic ailleurs le garde
  // là où il est allé.
  onDone: (refocus: boolean) => void;
  onToggle: (style: TextStyleToggle) => void;
};

// Texte d'une zone ouvert pour la frappe : un champ à la place de la zone, au
// même style, qui s'agrandit avec son texte comme la zone dessinée (une copie
// invisible du texte lui donne sa hauteur). Entrée passe à la ligne ; Échap ou
// le focus parti ailleurs referment le texte.
function SlideTextField({
  object,
  caret,
  onChange,
  onDone,
  onToggle,
}: SlideTextFieldProps) {
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef(false);
  const box = getSlideBoxStyle(object);
  const textStyle = getSlideTextStyle(object);

  useLayoutEffect(() => {
    const field = fieldRef.current;

    if (!field) {
      return;
    }

    field.focus({ preventScroll: true });

    if (caret === 'all') {
      field.select();
    } else {
      const at =
        caret === 'end' ? field.value.length : Math.min(caret, field.value.length);
      field.setSelectionRange(at, at);
    }
  }, [caret]);

  const finish = (refocus: boolean) => {
    if (!doneRef.current) {
      doneRef.current = true;
      onDone(refocus);
    }
  };

  return (
    <div
      className="absolute grid outline-2 outline-offset-2 outline-slide-label"
      style={{
        left: box.left,
        top: box.top,
        width: box.width,
        minHeight: box.height,
      }}
    >
      <div
        aria-hidden
        className={cn('invisible col-start-1 row-start-1', SLIDE_TEXT_CLASS)}
        style={textStyle}
      >
        {`${object.text} `}
      </div>
      <textarea
        ref={fieldRef}
        rows={1}
        value={object.text}
        maxLength={SLIDE_TEXT_MAX_LENGTH}
        aria-label="Texte de la zone"
        onChange={(event) => onChange(event.target.value)}
        onBlur={() => finish(false)}
        onKeyDown={(event) => {
          const style = getStyleShortcut(event);

          if (style) {
            event.preventDefault();
            onToggle(style);
          } else if (event.key === 'Escape') {
            event.preventDefault();
            finish(true);
          }
        }}
        className={cn(
          'col-start-1 row-start-1 m-0 block size-full min-h-0 min-w-0 resize-none self-stretch overflow-hidden rounded-none border-0 bg-transparent p-0 outline-none',
          SLIDE_TEXT_CLASS,
        )}
        style={textStyle}
      />
    </div>
  );
}
