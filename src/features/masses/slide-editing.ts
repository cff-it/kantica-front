import { SLIDE_HEIGHT } from './slide-geometry';
import type { MassSlide, SlideObject, SlideTextObject } from './types';

// Éditeur des diapositives (KAN-125) : fonctions pures, sans état React.

// Bornes du back (`UpdateMassSlideRequest`) : 50 objets par diapositive, texte
// d'une zone de 20 000 caractères, taille de 8 à 120 points.
export const SLIDE_MAX_OBJECTS = 50;
export const SLIDE_TEXT_MAX_LENGTH = 20000;
export const SLIDE_MIN_FONT_SIZE = 8;
export const SLIDE_MAX_FONT_SIZE = 120;

// Tailles proposées par « Réduire » et « Agrandir », comme dans PowerPoint :
// de point en point pour les petites tailles, par paliers ensuite.
const FONT_SIZE_STEPS = [
  8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 54, 60, 66, 72,
  80, 88, 96, 104, 112, 120,
];

export function getLargerFontSize(size: number): number {
  return (
    FONT_SIZE_STEPS.find((step) => step > size) ?? SLIDE_MAX_FONT_SIZE
  );
}

export function getSmallerFontSize(size: number): number {
  return (
    FONT_SIZE_STEPS.findLast((step) => step < size) ?? SLIDE_MIN_FONT_SIZE
  );
}

// Taille saisie dans la barre d'outils : un nombre entier de 8 à 120, sinon
// `null` (la saisie en cours n'est pas encore une taille).
export function parseFontSize(value: string): number | null {
  const trimmed = value.trim();

  if (!/^\d{1,3}$/.test(trimmed)) {
    return null;
  }

  const size = Number(trimmed);

  return size >= SLIDE_MIN_FONT_SIZE && size <= SLIDE_MAX_FONT_SIZE
    ? size
    : null;
}

// Diapositives telles qu'affichées : un contenu pas encore enregistré
// (`drafts`, par UUID) remplace celui reçu du back. Une diapositive sans
// brouillon reste le même objet (ses dessins ne sont pas refaits).
export function applySlideDrafts(
  slides: MassSlide[],
  drafts: ReadonlyMap<string, SlideObject[]>,
): MassSlide[] {
  if (drafts.size === 0) {
    return slides;
  }

  return slides.map((slide) => {
    const objects = drafts.get(slide.uuid);

    return objects ? { ...slide, objects } : slide;
  });
}

// Changement de la liste envoyé au back et pas encore confirmé (KAN-126) : la
// diapositive est montrée tout de suite à sa nouvelle place, retirée, ou
// remise (« Annuler » une suppression : la diapositive gardée par l'éditeur).
export type SlideLayoutChange =
  | { kind: 'move'; slideUuid: string; after: string | null }
  | { kind: 'remove'; slideUuid: string }
  | { kind: 'insert'; slide: MassSlide; after: string | null };

// Place d'une diapositive : ses voisines d'avant et d'après (`null` : aucune),
// pour la remettre au même endroit.
export type SlidePlace = { after: string | null; next: string | null };

// Place une diapositive derrière `after` (`null` : au début) ; `after` absent
// de la liste : la liste reste telle quelle.
export function moveSlideAfter<T extends { uuid: string }>(
  slides: readonly T[],
  slideUuid: string,
  after: string | null,
): T[] {
  const slide = slides.find((item) => item.uuid === slideUuid);
  const rest = slides.filter((item) => item.uuid !== slideUuid);
  const at =
    after === null ? 0 : rest.findIndex((item) => item.uuid === after) + 1;

  if (!slide || (after !== null && at === 0)) {
    return [...slides];
  }

  return [...rest.slice(0, at), slide, ...rest.slice(at)];
}

// Diapositives dans l'ordre affiché : les changements en route, dans l'ordre
// des gestes, sur la liste reçue du back. Une diapositive remise que la liste
// reçue a déjà est seulement placée. Sans changement, la même liste.
export function applySlideLayout(
  slides: MassSlide[],
  changes: readonly SlideLayoutChange[],
): MassSlide[] {
  return changes.reduce((list, change) => {
    switch (change.kind) {
      case 'remove':
        return list.filter((slide) => slide.uuid !== change.slideUuid);
      case 'move':
        return moveSlideAfter(list, change.slideUuid, change.after);
      case 'insert':
        return moveSlideAfter(
          list.some((slide) => slide.uuid === change.slide.uuid)
            ? list
            : [...list, change.slide],
          change.slide.uuid,
          change.after,
        );
    }
  }, slides);
}

// Place d'une diapositive dans la liste (voisines `null` si elle en est
// absente).
export function getSlidePlace(
  slides: readonly { uuid: string }[],
  slideUuid: string,
): SlidePlace {
  const index = slides.findIndex((slide) => slide.uuid === slideUuid);

  if (index < 0) {
    return { after: null, next: null };
  }

  return {
    after: index > 0 ? slides[index - 1].uuid : null,
    next: slides[index + 1]?.uuid ?? null,
  };
}

// `after` à envoyer pour remettre une diapositive à sa place dans `slides`
// (où elle n'est pas comptée) : derrière sa voisine d'avant si elle est
// encore là, sinon devant sa voisine d'après, sinon à la fin. La première de
// la liste revient au début.
export function resolveSlidePlace(
  slides: readonly { uuid: string }[],
  place: SlidePlace,
): string | null {
  if (place.after === null) {
    return null;
  }

  if (slides.some((slide) => slide.uuid === place.after)) {
    return place.after;
  }

  const next =
    place.next === null
      ? -1
      : slides.findIndex((slide) => slide.uuid === place.next);

  if (next >= 0) {
    return next > 0 ? slides[next - 1].uuid : null;
  }

  return slides.at(-1)?.uuid ?? null;
}

export function updateSlideObject(
  objects: SlideObject[],
  id: string,
  changes: Partial<Omit<SlideTextObject, 'id' | 'type'>>,
): SlideObject[] {
  return objects.map((object) =>
    object.id === id ? { ...object, ...changes } : object,
  );
}

export function removeSlideObject(
  objects: SlideObject[],
  id: string,
): SlideObject[] {
  return objects.filter((object) => object.id !== id);
}

// Place d'une nouvelle zone de texte, sur toute la largeur utile : la bande
// libre (sans aucun objet) la plus proche du milieu de la diapositive. Sans
// bande libre, le milieu, décalé vers le bas si une zone y est déjà posée
// (zones ajoutées l'une après l'autre). Posée sur les paroles, une zone les
// cacherait jusqu'à ce qu'on la déplace (KAN-127).
const NEW_BOX = { x: 90, width: 1100, height: 120 };
const NEW_BOX_MIDDLE = 300;
const NEW_BOX_MARGIN = 20;
const NEW_BOX_STEP = 10;

function overlaps(object: SlideObject, y: number): boolean {
  return (
    object.x < NEW_BOX.x + NEW_BOX.width &&
    NEW_BOX.x < object.x + object.width &&
    object.y < y + NEW_BOX.height &&
    y < object.y + object.height
  );
}

function getNewBoxY(objects: SlideObject[]): number {
  const lowest = NEW_BOX_MARGIN;
  const highest = SLIDE_HEIGHT - NEW_BOX.height - NEW_BOX_MARGIN;

  for (let gap = 0; gap <= highest - lowest; gap += NEW_BOX_STEP) {
    for (const y of [NEW_BOX_MIDDLE + gap, NEW_BOX_MIDDLE - gap]) {
      if (
        y >= lowest &&
        y <= highest &&
        !objects.some((object) => overlaps(object, y))
      ) {
        return y;
      }
    }
  }

  let y = NEW_BOX_MIDDLE;

  while (
    objects.some((object) => object.x === NEW_BOX.x && object.y === y) &&
    y + 40 <= highest
  ) {
    y += 40;
  }

  return y;
}

// Style d'une nouvelle zone de texte : Source Sans 3 blanc de 40 points.
export const NEW_TEXT_STYLE: Pick<
  SlideTextObject,
  'font' | 'size' | 'bold' | 'italic' | 'color' | 'align'
> = {
  font: 'Source Sans 3',
  size: 40,
  bold: false,
  italic: false,
  color: '#ffffff',
  align: 'left',
};

// Nouvelle zone de texte : « Texte », au style de `NEW_TEXT_STYLE`.
export function createTextBox(objects: SlideObject[]): SlideTextObject {
  const { x, width, height } = NEW_BOX;
  const y = getNewBoxY(objects);

  return {
    id: createObjectId(objects),
    type: 'text',
    x,
    y,
    width,
    height,
    text: 'Texte',
    ...NEW_TEXT_STYLE,
    uppercase: false,
    letter_spacing: 0,
    line_height: 1.2,
  };
}

// Identifiant unique dans la diapositive (lettres, chiffres et « - » : règle
// du back). `crypto.randomUUID` manque hors HTTPS (essai depuis une adresse du
// réseau local) : le hasard de `Math.random` suffit ici.
function createObjectId(objects: SlideObject[]): string {
  const ids = new Set(objects.map((object) => object.id));

  for (;;) {
    const id = `text-${Math.random().toString(36).slice(2, 10)}`;

    if (!ids.has(id)) {
      return id;
    }
  }
}

// API de position du curseur : `caretPositionFromPoint` (Firefox, Chrome
// récent), sinon `caretRangeFromPoint` (Safari).
type CaretDocument = {
  caretPositionFromPoint?: (x: number, y: number) => CaretPosition | null;
  caretRangeFromPoint?: (x: number, y: number) => Range | null;
};

// Place du curseur dans le texte d'une zone, d'après le point touché (second
// clic sur une zone choisie) : décalage dans son nœud de texte, qui est le
// texte de la zone (`text-transform` ne change que l'affichage). `null` hors
// du texte ou sans l'API du navigateur.
export function getTextOffsetAt(
  element: HTMLElement,
  clientX: number,
  clientY: number,
): number | null {
  const doc = element.ownerDocument as unknown as CaretDocument;
  let node: Node | null = null;
  let offset = 0;

  if (doc.caretPositionFromPoint) {
    const position = doc.caretPositionFromPoint(clientX, clientY);
    node = position?.offsetNode ?? null;
    offset = position?.offset ?? 0;
  } else if (doc.caretRangeFromPoint) {
    const range = doc.caretRangeFromPoint(clientX, clientY);
    node = range?.startContainer ?? null;
    offset = range?.startOffset ?? 0;
  }

  if (!node || node.nodeType !== Node.TEXT_NODE || !element.contains(node)) {
    return null;
  }

  return offset;
}

// Première ligne d'une zone de texte : son nom pour un lecteur d'écran.
export function getTextBoxName(object: SlideTextObject): string {
  return object.text.trim().split('\n')[0]?.trim() || 'vide';
}

// Raccourcis de l'historique, comme dans les logiciels de bureau : Ctrl ou ⌘
// + Z annule ; Maj + Ctrl ou ⌘ + Z, ou Ctrl + Y, rétablit (⌘ + Y ouvre
// l'historique du navigateur sur un Mac : laissé au navigateur). `event.key`
// suit la disposition du clavier (le Z d'un clavier AZERTY).
export function getHistoryShortcut(
  event: KeyboardEvent,
): 'undo' | 'redo' | null {
  if (event.altKey || event.isComposing || !(event.metaKey || event.ctrlKey)) {
    return null;
  }

  const key = event.key.toLowerCase();

  if (key === 'z') {
    return event.shiftKey ? 'redo' : 'undo';
  }

  return key === 'y' && event.ctrlKey && !event.metaKey && !event.shiftKey
    ? 'redo'
    : null;
}

// Champs qui ont leur propre « Annuler » (texte, nombre) : les raccourcis de
// l'éditeur ne s'y appliquent pas. Une liste de choix ou une couleur n'en ont
// pas.
const TEXT_INPUT_TYPES = new Set([
  'text',
  'search',
  'url',
  'tel',
  'email',
  'password',
  'number',
]);

export function isTextEntry(target: EventTarget | null): boolean {
  if (target instanceof HTMLTextAreaElement) {
    return true;
  }

  if (target instanceof HTMLInputElement) {
    return TEXT_INPUT_TYPES.has(target.type);
  }

  return target instanceof HTMLElement && target.isContentEditable;
}
