import type { SlideObject } from './types';

// Objets d'une diapositive déplacés, redimensionnés et empilés (KAN-127) :
// fonctions pures, sans état React. Positions et tailles en pixels d'une
// diapositive de 1280 × 720 ; un objet reste entier dans la diapositive (règle
// du back, `SlideTemplate::fits`).

export const SLIDE_WIDTH = 1280;
export const SLIDE_HEIGHT = 720;

// Plus petite largeur ou hauteur d'un objet redimensionné.
export const SLIDE_OBJECT_MIN_SIZE = 20;

// Pas des flèches du clavier : 10 pixels, 1 avec Maj (comme Google Slides).
export const NUDGE_STEP = 10;
export const NUDGE_FINE_STEP = 1;

// Distance, en pixels de la diapositive, sous laquelle un bord ou un milieu
// se cale sur un repère.
export const SNAP_DISTANCE = 8;

export type SlideRect = { x: number; y: number; width: number; height: number };

// Poignées de redimensionnement : les quatre coins et le milieu des côtés.
export type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export const RESIZE_HANDLES: ResizeHandle[] = [
  'nw',
  'n',
  'ne',
  'e',
  'se',
  's',
  'sw',
  'w',
];

// Lignes sur lesquelles un objet se cale : `x` verticales, `y` horizontales.
export type SnapLines = { x: number[]; y: number[] };

// Repères montrés pendant un geste : les lignes où l'objet s'est calé.
export type SlideGuides = { vertical: number[]; horizontal: number[] };

export const NO_GUIDES: SlideGuides = { vertical: [], horizontal: [] };

export function getSlideRect(object: SlideObject): SlideRect {
  return {
    x: object.x,
    y: object.y,
    width: object.width,
    height: object.height,
  };
}

export function isSameRect(a: SlideRect, b: SlideRect): boolean {
  return (
    a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
  );
}

// Rectangle déplacé de (dx, dy), au pixel près, sans sortir de la diapositive.
export function moveRect(rect: SlideRect, dx: number, dy: number): SlideRect {
  return {
    ...rect,
    x: Math.max(0, Math.min(Math.round(rect.x + dx), SLIDE_WIDTH - rect.width)),
    y: Math.max(
      0,
      Math.min(Math.round(rect.y + dy), SLIDE_HEIGHT - rect.height),
    ),
  };
}

// Rectangle redimensionné par une poignée tirée de (dx, dy) : seuls les côtés
// de la poignée bougent, le côté opposé reste en place. Jamais plus petit que
// SLIDE_OBJECT_MIN_SIZE, ou que sa taille de départ si elle l'est déjà (le
// back accepte toute taille : un objet n'est pas agrandi d'office, revue de
// la PR) ; jamais hors de la diapositive (le bord de la diapositive
// l'emporte).
export function resizeRect(
  rect: SlideRect,
  handle: ResizeHandle,
  dx: number,
  dy: number,
): SlideRect {
  const minWidth = Math.min(SLIDE_OBJECT_MIN_SIZE, rect.width);
  const minHeight = Math.min(SLIDE_OBJECT_MIN_SIZE, rect.height);
  let left = rect.x;
  let top = rect.y;
  let right = rect.x + rect.width;
  let bottom = rect.y + rect.height;

  if (handle.includes('w')) {
    left = Math.max(
      0,
      Math.min(Math.round(left + dx), right - minWidth),
    );
  }

  if (handle.includes('e')) {
    right = Math.min(
      SLIDE_WIDTH,
      Math.max(Math.round(right + dx), left + minWidth),
    );
  }

  if (handle.includes('n')) {
    top = Math.max(
      0,
      Math.min(Math.round(top + dy), bottom - minHeight),
    );
  }

  if (handle.includes('s')) {
    bottom = Math.min(
      SLIDE_HEIGHT,
      Math.max(Math.round(bottom + dy), top + minHeight),
    );
  }

  return { x: left, y: top, width: right - left, height: bottom - top };
}

// Repères de la diapositive : ses bords et ses milieux, puis les bords et les
// milieux des autres objets.
export function getSnapLines(
  objects: readonly SlideObject[],
  exceptId: string,
): SnapLines {
  const lines: SnapLines = {
    x: [0, SLIDE_WIDTH / 2, SLIDE_WIDTH],
    y: [0, SLIDE_HEIGHT / 2, SLIDE_HEIGHT],
  };

  for (const object of objects) {
    if (object.id !== exceptId) {
      lines.x.push(object.x, object.x + object.width / 2, object.x + object.width);
      lines.y.push(
        object.y,
        object.y + object.height / 2,
        object.y + object.height,
      );
    }
  }

  return lines;
}

// Plus petit décalage qui pose l'un des points sur une ligne, s'il est sous
// SNAP_DISTANCE ; `null` sinon.
function findSnap(points: number[], lines: number[]): number | null {
  let best: number | null = null;

  for (const point of points) {
    for (const line of lines) {
      const offset = line - point;

      if (
        Math.abs(offset) <= SNAP_DISTANCE &&
        (best === null || Math.abs(offset) < Math.abs(best))
      ) {
        best = offset;
      }
    }
  }

  return best;
}

// Lignes sur lesquelles tombe l'un des points (à un demi-pixel près : les
// positions sont arrondies au pixel).
function getTouchedLines(points: number[], lines: number[]): number[] {
  return [
    ...new Set(
      lines.filter((line) =>
        points.some((point) => Math.abs(point - line) <= 0.5),
      ),
    ),
  ];
}

function getXPoints(rect: SlideRect): number[] {
  return [rect.x, rect.x + rect.width / 2, rect.x + rect.width];
}

function getYPoints(rect: SlideRect): number[] {
  return [rect.y, rect.y + rect.height / 2, rect.y + rect.height];
}

// Objet déplacé : ses bords ou son milieu se calent sur le repère le plus
// proche, horizontalement et verticalement.
export function snapMovedRect(
  rect: SlideRect,
  lines: SnapLines,
): { rect: SlideRect; guides: SlideGuides } {
  const snapped = moveRect(
    rect,
    findSnap(getXPoints(rect), lines.x) ?? 0,
    findSnap(getYPoints(rect), lines.y) ?? 0,
  );

  return {
    rect: snapped,
    guides: {
      vertical: getTouchedLines(getXPoints(snapped), lines.x),
      horizontal: getTouchedLines(getYPoints(snapped), lines.y),
    },
  };
}

// Objet redimensionné : les côtés tirés se calent sur le repère le plus
// proche ; les autres ne bougent pas.
export function snapResizedRect(
  rect: SlideRect,
  handle: ResizeHandle,
  lines: SnapLines,
): { rect: SlideRect; guides: SlideGuides } {
  const xEdges = [
    ...(handle.includes('w') ? [rect.x] : []),
    ...(handle.includes('e') ? [rect.x + rect.width] : []),
  ];
  const yEdges = [
    ...(handle.includes('n') ? [rect.y] : []),
    ...(handle.includes('s') ? [rect.y + rect.height] : []),
  ];
  const snapped = resizeRect(
    rect,
    handle,
    findSnap(xEdges, lines.x) ?? 0,
    findSnap(yEdges, lines.y) ?? 0,
  );
  const snappedX = [
    ...(handle.includes('w') ? [snapped.x] : []),
    ...(handle.includes('e') ? [snapped.x + snapped.width] : []),
  ];
  const snappedY = [
    ...(handle.includes('n') ? [snapped.y] : []),
    ...(handle.includes('s') ? [snapped.y + snapped.height] : []),
  ];

  return {
    rect: snapped,
    guides: {
      vertical: getTouchedLines(snappedX, lines.x),
      horizontal: getTouchedLines(snappedY, lines.y),
    },
  };
}

// Ordre des objets (vocabulaire du cadrage) : « Premier plan » (`front`),
// « Avancer » (`forward`), « Reculer » (`backward`), « Arrière-plan »
// (`back`). Le premier objet de la liste est dessous.
export type StackChange = 'front' | 'forward' | 'backward' | 'back';

// Place qu'aurait l'objet `index` après le changement.
function getStackTarget(
  index: number,
  count: number,
  change: StackChange,
): number {
  switch (change) {
    case 'front':
      return count - 1;
    case 'forward':
      return Math.min(index + 1, count - 1);
    case 'backward':
      return Math.max(index - 1, 0);
    case 'back':
      return 0;
  }
}

// Le changement déplace-t-il l'objet ? (bouton désactivé sinon)
export function canRestack(
  index: number,
  count: number,
  change: StackChange,
): boolean {
  return index >= 0 && getStackTarget(index, count, change) !== index;
}

// Objets dans le nouvel ordre ; la même liste si rien ne change.
export function restackSlideObject(
  objects: SlideObject[],
  id: string,
  change: StackChange,
): SlideObject[] {
  const index = objects.findIndex((object) => object.id === id);

  if (!canRestack(index, objects.length, change)) {
    return objects;
  }

  const target = getStackTarget(index, objects.length, change);
  const rest = objects.filter((object) => object.id !== id);

  return [...rest.slice(0, target), objects[index], ...rest.slice(target)];
}
