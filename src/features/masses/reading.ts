import { isAxiosError } from 'axios';

import type {
  MassComposition,
  MassPart,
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

// Nom d'une partie : son libellé (KAN-107 : « Chant d'entrée »), sinon son
// rang dans la messe (le rang réel, avant tout filtre : le programme et les
// paroles disent la même chose, revue de la PR de KAN-105).
function getPartName(parts: MassPart[], part: MassPart): string {
  return part.label || `Partie ${parts.indexOf(part) + 1}`;
}

// « Programme des chants » d'une messe lue par un membre connecté : les mêmes
// lignes que le programme public, tirées de la composition.
export function getProgramSongs(parts: MassPart[]): PublicMassPart[] {
  return parts.filter(isSung).map((part) => ({
    id: part.id,
    name: getPartName(parts, part),
    title: part.song?.title ?? '',
  }));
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

  const sections = new Map(
    (part.song.sections ?? []).map((section) => [section.id, section]),
  );
  const sung = part.order.flatMap((item) => {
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

  if (sung.length === 0) {
    return null;
  }

  return {
    part: { id: part.id, name: getPartName(mass.parts, part) },
    song: { title: part.song.title, author: part.song.author },
    sections: sung,
  };
}
