import { isAxiosError } from 'axios';

import { getValidationMessage } from '@/lib/form-errors';

import type {
  AelfZone,
  MassPart,
  MassReadingCode,
  MassReadingsStatus,
} from './types';

// Lectures du jour (KAN-109) : libellés, calendriers et messages, fonctions
// pures.

export const MASS_READING_OPTIONS: readonly {
  value: MassReadingCode;
  label: string;
}[] = [
  { value: 'lecture_1', label: '1re lecture' },
  { value: 'psaume', label: 'Psaume' },
  { value: 'lecture_2', label: '2e lecture' },
  { value: 'acclamation', label: 'Acclamation' },
  { value: 'evangile', label: 'Évangile' },
];

// Calendriers de l'AELF, le premier par défaut (décision du cadrage du lot 6).
export const AELF_ZONE_OPTIONS: readonly { value: AelfZone; label: string }[] =
  [
    { value: 'afrique', label: 'Afrique (dont Madagascar)' },
    { value: 'belgique', label: 'Belgique' },
    { value: 'canada', label: 'Canada' },
    { value: 'france', label: 'France' },
    { value: 'luxembourg', label: 'Luxembourg' },
    { value: 'monaco', label: 'Monaco' },
    { value: 'romain', label: 'Romain (calendrier universel)' },
    { value: 'suisse', label: 'Suisse' },
  ];

// L'AELF n'a pas répondu (503 du back, code `AELF_UNAVAILABLE`).
export function isAelfUnavailableError(error: unknown): boolean {
  return (
    isAxiosError(error) &&
    error.response?.status === 503 &&
    (error.response.data as { code?: unknown } | undefined)?.code ===
      'AELF_UNAVAILABLE'
  );
}

// Message d'un échec de « Récupérer les lectures du jour » : l'AELF muette, un
// jour sans lecture ou une messe sans élément qui en reçoive (422, raison du
// back), sinon un nouvel essai.
export function getReadingsErrorMessage(error: unknown): string {
  if (isAelfUnavailableError(error)) {
    return "L'AELF ne répond pas pour l'instant : réessayez dans un moment.";
  }

  return (
    getValidationMessage(error, 'readings') ??
    'Impossible de récupérer les lectures du jour. Réessayez.'
  );
}

// Avertissement après une création ou une duplication (`meta.readings`) :
// l'AELF muette, ou un jour sans lecture ; rien sinon.
export function getCreatedReadingsWarning(
  status: MassReadingsStatus,
): string | null {
  if (status === 'unavailable') {
    return "Les lectures du jour n'ont pas été récupérées : l'AELF ne répond pas. Réessayez avec « Récupérer les lectures du jour ».";
  }

  return status === 'missing'
    ? "L'AELF ne donne pas de lectures pour ce jour."
    : null;
}

// Les lectures de la messe ont-elles déjà été récupérées (ou saisies) ?
export function hasReadingContent(parts: MassPart[]): boolean {
  return parts.some(
    (part) =>
      part.reading !== null &&
      (part.reference !== null || part.title !== null || part.text !== null),
  );
}
