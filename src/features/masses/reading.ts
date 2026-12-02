import { isAxiosError } from 'axios';

import type { SongSection } from '@/features/songs';

import type {
  MassComposition,
  MassPart,
  PublicLyricsSection,
  PublicMassLyrics,
  PublicMassPart,
} from './types';

// Lecture d'une messe (KAN-105) : adresse, programme et paroles, pour la page
// ouverte avec ou sans connexion. Fonctions pures, sans état React.

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// UUID d'une messe lu dans l'adresse (`/masses/:uuid`), en minuscules comme le
// back les range ; sinon `null` (« Messe introuvable », sans appel au back).
// Un ancien numéro (`/masses/42`, avant KAN-105) n'en est pas un.
export function parseMassUuid(value: string | undefined): string | null {
  return value && UUID_PATTERN.test(value) ? value.toLowerCase() : null;
}

// Identifiant d'une partie lu dans l'adresse (`/parts/:partId`) : un entier
// positif, sinon `null`.
export function parsePartId(value: string | undefined): number | null {
  if (!value || !/^[1-9][0-9]{0,17}$/.test(value)) {
    return null;
  }

  return Number(value);
}

// Brouillon lu sans connexion (KAN-105) : le back répond 404 avec ce code, et
// rien de la messe.
export function isMassNotPublishedError(error: unknown): boolean {
  return (
    isAxiosError(error) &&
    error.response?.status === 404 &&
    (error.response.data as { code?: unknown } | undefined)?.code ===
      'MASS_NOT_PUBLISHED'
  );
}

// Partie que le programme montre, comme le back pour le programme public
// (`MassProgramBuilder`) : un chant et au moins une strophe cochée.
function isSung(part: MassPart): boolean {
  return part.song !== null && part.order.some((item) => item.selected);
}

// Lecture du jour récupérée de l'AELF (KAN-109) : une référence ou un titre,
// comme le back pour le programme public (`ShowPublicMassAction`).
function hasReading(part: MassPart): boolean {
  return part.reference !== null || part.title !== null;
}

// Nom d'une partie : son libellé (KAN-107 : « Chant d'entrée »), sinon son
// rang dans la messe (le rang réel, avant tout filtre : le programme et les
// paroles disent la même chose, revue de la PR de KAN-105).
function getPartName(parts: MassPart[], part: MassPart): string {
  return part.label || `Partie ${parts.indexOf(part) + 1}`;
}

// Paroles d'un chant dans la messe : les strophes cochées, dans l'ordre de chant
// (un refrain répété revient), avec leur libellé affiché.
function getSungSections(part: MassPart): PublicLyricsSection[] {
  const sections = new Map(
    (part.song?.sections ?? []).map((section) => [section.id, section]),
  );

  return part.order.flatMap((item) => {
    const section = item.selected ? sections.get(item.section_id) : undefined;

    return section
      ? [
          {
            label: section.display_label,
            type: section.type,
            number: section.display_number,
            text: section.text,
          },
        ]
      : [];
  });
}

// Déroulé d'une messe lue par un membre connecté (KAN-111), tiré de la
// composition : les mêmes éléments que le programme public (chants projetés et
// leurs paroles, lectures du jour), avec en plus le texte de tout élément qui
// en porte (lectures, prières, annonces, Credo récité). Un élément sans rien à
// montrer n'y est pas.
export function getProgramParts(parts: MassPart[]): PublicMassPart[] {
  return parts.flatMap((part) => {
    const sung = isSung(part);
    const reading = hasReading(part);
    const text = part.text && part.text.trim() !== '' ? part.text : null;

    if (!sung && !reading && text === null) {
      return [];
    }

    return [
      {
        id: part.id,
        name: getPartName(parts, part),
        kind: part.kind,
        title: sung ? (part.song?.title ?? null) : null,
        author: sung ? (part.song?.author ?? null) : null,
        sections: sung ? getSungSections(part) : [],
        reference: reading ? part.reference : null,
        reading_title: reading ? part.title : null,
        text,
      },
    ];
  });
}

// Paroles d'un chant pour un membre connecté, tirées de la composition (un
// brouillon ne se lit pas par la route publique) : les strophes cochées, dans
// l'ordre de chant de la messe, comme `ShowPublicMassLyricsAction` du back.
// `null` pour une partie inconnue ou que le programme ne montre pas.
export function getPartLyrics(
  mass: MassComposition,
  partId: number,
): PublicMassLyrics | null {
  const part = mass.parts.find((item) => item.id === partId);

  if (!part || !part.song || !isSung(part)) {
    return null;
  }

  const sung = getSungSections(part);

  if (sung.length === 0) {
    return null;
  }

  return {
    part: { id: part.id, name: getPartName(mass.parts, part) },
    song: { title: part.song.title, author: part.song.author },
    sections: sung,
  };
}

// Les strophes d'un chant de la messe au format de la fiche du chant
// (`SongLyrics`) : un rang propre à chaque strophe, une même strophe pouvant
// revenir (refrain répété) ; une strophe sans type se lit comme un couplet.
export function toSongSections(sections: PublicLyricsSection[]): SongSection[] {
  return sections.map((section, index) => ({
    id: index,
    uuid: '',
    type: section.type ?? 'couplet',
    label: null,
    number: section.number,
    display_number: section.number,
    display_label: section.label,
    text: section.text,
    position: index,
  }));
}
