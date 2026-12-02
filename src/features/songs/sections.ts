import type { SongSectionInput } from './schemas';
import type { SectionType, SongSection, SongSectionPayload } from './types';

// Types d'une strophe (KAN-97) : couplet, refrain, ou « autre » avec un libellé
// saisi à la main.
export const SECTION_TYPES = ['couplet', 'refrain', 'autre'] as const;

// Choix du type dans la carte d'une strophe.
export const SECTION_TYPE_OPTIONS = [
  { value: 'couplet', label: 'Couplet' },
  { value: 'refrain', label: 'Refrain' },
  { value: 'autre', label: 'Autre' },
] as const;

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  couplet: 'Couplet',
  refrain: 'Refrain',
  autre: 'Autre',
};

// Valeurs de départ du formulaire : les strophes du chant, dans l'ordre de leur
// position. L'identifiant (`section_id`) n'est pas affiché mais voyage avec la
// strophe : le PUT remplace la liste, et une strophe renvoyée sans `id` serait
// recréée au lieu d'être mise à jour. Le numéro (`number`) et le libellé
// (`label`) sont affichés : omis, ils seraient effacés.
export function getSectionsDefaults(
  sections: SongSection[] = [],
): SongSectionInput[] {
  return [...sections]
    .sort((a, b) => a.position - b.position)
    .map((section) => ({
      section_id: section.id,
      type: section.type,
      label: section.label ?? '',
      number: section.number,
      text: section.text,
    }));
}

// Strophe ajoutée par « Ajouter un couplet » ou « Ajouter un refrain » : pas
// encore enregistrée (pas d'identifiant), sans numéro saisi, texte à écrire.
export function createEmptySection(
  type: 'couplet' | 'refrain',
): SongSectionInput {
  return { section_id: null, type, label: '', number: null, text: '' };
}

// Corps des strophes du POST et du PUT : l'ordre de la liste est l'ordre
// affiché, le back en tire la position de chaque strophe. Le libellé ne part
// que pour une strophe « autre » : le back le refuse pour les autres types.
export function toSectionsPayload(
  sections: SongSectionInput[],
): SongSectionPayload[] {
  return sections.map(({ section_id, type, label, number, text }) => ({
    ...(section_id === null ? {} : { id: section_id }),
    type,
    ...(type === 'autre' ? { label: label.trim() } : {}),
    number,
    text,
  }));
}

type NumberedSection = {
  type: SectionType;
  // Numéro saisi ; une saisie illisible (texte) compte comme absente.
  number: number | string | null;
  label?: string | null;
};

// Numéros affichés, calculés comme le back (`VerseNumbering`, KAN-97) pour que
// les titres des cartes suivent la saisie : le numéro saisi l'emporte ; sinon
// un couplet suit le couplet précédent, un refrain le refrain précédent quand
// le chant en a plusieurs (un refrain unique n'a pas de numéro), et une
// strophe « autre » n'a que son numéro saisi.
export function getDisplayNumbers(
  sections: NumberedSection[],
): (number | null)[] {
  const severalChoruses =
    sections.filter((section) => section.type === 'refrain').length > 1;
  let previousVerse = 0;
  let previousChorus = 0;

  return sections.map((section) => {
    const entered = typeof section.number === 'number' ? section.number : null;

    if (section.type === 'couplet') {
      previousVerse = entered ?? previousVerse + 1;

      return previousVerse;
    }

    if (section.type === 'refrain' && (entered !== null || severalChoruses)) {
      previousChorus = entered ?? previousChorus + 1;

      return previousChorus;
    }

    return section.type === 'autre' ? entered : null;
  });
}

// Titres des strophes (`SectionLabels` du back) : « Couplet 2 », « Refrain »,
// « Refrain 2 », « Pont » (libellé saisi, suivi de son numéro saisi).
export function getSectionTitles(sections: NumberedSection[]): string[] {
  const numbers = getDisplayNumbers(sections);

  return sections.map((section, index) => {
    const name =
      section.type === 'autre'
        ? section.label?.trim() || 'Autre'
        : SECTION_TYPE_LABELS[section.type];
    const number = numbers[index];

    return number === null ? name : `${name} ${number}`;
  });
}

// Valeur du champ « Numéro » : vide, pas de numéro (`null`) ; sinon le nombre
// lu. Seuls les chiffres sont convertis : `Number()` accepterait aussi `0x10`
// (16) ou `1e2` (100), et le numéro envoyé différerait de celui affiché. Toute
// autre saisie (« abc », « 1,5 », « -2 ») reste du texte : le schéma la refuse
// (« Numéro de 1 à 999. ») et le champ la garde telle quelle, au lieu de
// l'effacer ou d'afficher « NaN » quand la carte est déplacée.
export function parseSectionNumber(value: unknown): number | string | null {
  if (value === null || value === undefined) {
    return null;
  }

  const text = String(value).trim();

  if (text === '') {
    return null;
  }

  return /^\d+$/.test(text) ? Number(text) : text;
}

// Première ligne non vide du texte d'une strophe : aperçu de la carte pendant
// un glisser-déposer.
export function getFirstLine(text: string): string {
  return (
    text
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line !== '') ?? ''
  );
}

// « 0 strophe », « 1 strophe », « 3 strophes » : le pluriel dès deux.
export function getSectionCountLabel(count: number): string {
  return `${count} strophe${count > 1 ? 's' : ''}`;
}
