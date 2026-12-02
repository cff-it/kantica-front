import type { SongSection } from '@/features/songs';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import type { MassOrderItem, MassPart } from './types';

// Composition d'une messe (KAN-7, KAN-17) : en-tête et ordre de chant des
// sections (l'adresse se lit dans `reading.ts`, KAN-105). Fonctions pures, sans état React.

// Message d'un échec de la composition (choix, retrait, ordre de chant). 404 :
// la messe ou la partie a disparu entre-temps (la messe est rechargée) ; 403 :
// droit retiré ; 422 : la raison du back ; sinon, `fallback`. Seul le dernier
// cas invite à réessayer : un nouvel essai échouerait pareil dans les autres.
export function getCompositionErrorMessage(
  error: unknown,
  field: string,
  fallback: string,
): string {
  if (isNotFoundError(error)) {
    return "Cette messe ou cette partie n'existe plus.";
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de modifier cette messe.";
  }

  return getValidationMessage(error, field) ?? fallback;
}

const shortDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

// « Dim. 29 nov. » : date de l'en-tête de la composition (maquette).
export function formatMassShortDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return value;
  }

  const [year, month, day] = match.slice(1).map(Number);
  const text = shortDateFormatter.format(new Date(Date.UTC(year, month - 1, day)));

  return text.charAt(0).toUpperCase() + text.slice(1);
}

// « 6 / 7 parties prêtes » : une partie est prête dès qu'elle a un cantique
// (décision du cadrage).
export function getReadyPartsLabel(parts: MassPart[]): string {
  const songs = parts.filter((part) => part.allows_song);
  const ready = songs.filter((part) => part.song !== null).length;

  return getSongsCountLabel(ready, songs.length);
}

// Libellé d'un élément (KAN-107, copié de la structure : « Chant d'entrée »),
// sinon son rang dans la messe.
export function getPartLabel(part: MassPart, index: number): string {
  return part.label || `Partie ${index + 1}`;
}

// Début du texte d'un élément non chanté, sur une ligne : aperçu de sa carte.
export function getTextExcerpt(text: string, length = 80): string {
  const line = text.replace(/\s+/g, ' ').trim();

  return line.length > length ? `${line.slice(0, length - 1).trimEnd()}…` : line;
}

// « 5 / 18 chants » : les éléments qui ont un chant, sur ceux qui en acceptent
// un (KAN-107 : une lecture ou une annonce n'en a jamais). En-tête de la
// modification et colonne « Chants » de la liste des messes.
export function getSongsCountLabel(ready: number, total: number): string {
  return `${ready} / ${total} ${total > 1 ? 'chants' : 'chant'}`;
}

// Libellé d'une strophe dans l'ordre de chant : « Refrain », « Refrain 2 »,
// « Couplet 2 », « Pont ». C'est celui que le back calcule (`display_label`,
// KAN-97), le même que sur la fiche et dans le programme.
export function getSectionLabel(section: SongSection): string {
  return section.display_label;
}

// Première ligne des paroles (« Venez, divin Messie, sauver nos jours
// infortunés… »), coupée à l'affichage : des points de suspension remplacent
// la ponctuation de fin quand d'autres lignes suivent.
export function getSectionExcerpt(section: SongSection): string {
  const lines = section.text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');

  if (lines.length === 0) {
    return '';
  }

  return lines.length > 1
    ? `${lines[0].replace(/[\s,;:.!?…]+$/u, '')}…`
    : lines[0];
}

export type EditorItem = MassOrderItem & {
  section: SongSection;
};

// Lignes de l'éditeur de l'ordre de chant : l'ordre enregistré, puis, décochées,
// les sections du cantique qui n'y figurent pas (section ajoutée au répertoire
// après la composition). Le back exige chaque section au moins une fois : le
// premier envoi les enregistre. Un élément qui renvoie à une section inconnue
// est ignoré.
export function getEditorItems(part: MassPart): EditorItem[] {
  const sections = part.song?.sections ?? [];
  const byId = new Map(sections.map((section) => [section.id, section]));
  const items: EditorItem[] = [];

  for (const item of part.order) {
    const section = byId.get(item.section_id);

    if (section) {
      items.push({ ...item, section });
    }
  }

  for (const section of sections) {
    if (!items.some((item) => item.section_id === section.id)) {
      items.push({ section_id: section.id, selected: false, section });
    }
  }

  return items;
}

// Corps de l'envoi : la liste complète, sans les sections jointes.
export function toOrderItems(items: EditorItem[]): MassOrderItem[] {
  return items.map(({ section_id, selected }) => ({ section_id, selected }));
}

export function toggleOrderItem(items: EditorItem[], index: number): EditorItem[] {
  return items.map((item, position) =>
    position === index ? { ...item, selected: !item.selected } : item,
  );
}

// Identifiant stable de chaque ligne pour le glisser-déposer (KAN-93) : un
// refrain peut revenir plusieurs fois, la section seule ne suffit pas. « 12-0 »
// est la première occurrence de la section 12, « 12-1 » la deuxième.
export function getOrderItemKeys(items: EditorItem[]): string[] {
  const occurrences = new Map<number, number>();

  return items.map((item) => {
    const occurrence = occurrences.get(item.section_id) ?? 0;

    occurrences.set(item.section_id, occurrence + 1);

    return `${item.section_id}-${occurrence}`;
  });
}

// Refrain du cantique (le premier, s'il y en a plusieurs) et ses couplets :
// sans refrain ni couplet, « Refrain entre les couplets » n'a pas de sens.
export function getChorus(items: EditorItem[]): SongSection | null {
  const hasVerse = items.some((item) => item.section.type === 'couplet');

  return hasVerse
    ? (items.find((item) => item.section.type === 'refrain')?.section ?? null)
    : null;
}

// Le refrain revient plusieurs fois : « Refrain entre les couplets » est actif.
export function hasRepeatedChorus(items: EditorItem[], chorus: SongSection): boolean {
  return items.filter((item) => item.section_id === chorus.id).length > 1;
}

// « Refrain entre les couplets » (décision du cadrage) : le refrain est placé
// avant chaque couplet qui n'en a pas déjà un juste avant (R · C1 · R · C2 · R ·
// C3 pour l'ordre du répertoire R · C1 · C2 · C3) ; au second appui, seules ses
// répétitions partent, la première occurrence reste avec sa case. Les cases et
// les flèches restent pour ajuster.
export function toggleChorusBetweenVerses(
  items: EditorItem[],
  chorus: SongSection,
): EditorItem[] {
  if (hasRepeatedChorus(items, chorus)) {
    let kept = false;

    return items.filter((item) => {
      if (item.section_id !== chorus.id) {
        return true;
      }

      if (kept) {
        return false;
      }

      kept = true;

      return true;
    });
  }

  const result: EditorItem[] = [];

  for (const item of items) {
    if (
      item.section.type === 'couplet' &&
      result.at(-1)?.section_id !== chorus.id
    ) {
      result.push({ section_id: chorus.id, selected: true, section: chorus });
    }

    result.push(item);
  }

  return result;
}

// Saisie de l'éditeur d'un élément (KAN-107) : libellé et texte tels que tapés,
// gardés tant qu'ils ne sont pas enregistrés (`MassPartDraftsProvider`).
export type MassPartDraft = { label: string; text: string };

// La saisie diffère de ce qui est enregistré, blancs autour ignorés (le back les
// retire) ; le texte ne compte que pour un élément qui en porte un.
export function isPartDraftChanged(part: MassPart, draft: MassPartDraft): boolean {
  return (
    draft.label.trim() !== part.label ||
    (part.allows_text && draft.text.trim() !== (part.text ?? ''))
  );
}

// Valeurs de départ de l'éditeur : la saisie gardée si elle diffère encore de
// ce qui est enregistré ; sinon (enregistrée entre-temps), les valeurs du back.
export function getPartEditorValues(
  part: MassPart,
  draft: MassPartDraft | undefined,
): MassPartDraft {
  if (draft && isPartDraftChanged(part, draft)) {
    return draft;
  }

  return { label: part.label, text: part.text ?? '' };
}
