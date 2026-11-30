import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { formatMassShortDate } from './composition';
import type { LiturgicalCycle, MassProgramPart } from './types';
import { getCycleLabel } from './utils';

// Programme d'une messe (KAN-5) et PPTX (KAN-19) : fonctions pures, sans état
// React.

// Largeur d'une diapositive du PPTX en points (13,333 pouces, format « Grand
// écran » de PowerPoint) : l'aperçu reprend les tailles du fichier en part de
// sa largeur (unités `cqw` de son conteneur).
const SLIDE_WIDTH_PT = 960;

// Taille en points du PPTX, en `cqw` de l'aperçu (50 pt : 5,21 % de la largeur).
export function toSlideUnits(points: number): string {
  return `${(points / SLIDE_WIDTH_PT) * 100}cqw`;
}

// « Dim. 29 nov. · Année B » : sous le nom de la messe (maquettes).
export function formatProgramDate(
  date: string,
  cycle: LiturgicalCycle | null,
): string {
  const day = formatMassShortDate(date);

  return cycle ? `${day} · ${getCycleLabel(cycle)}` : day;
}

// Partie que le PPTX ignore (aucune diapositive) : la raison, à la place du
// résumé. `null` pour une partie projetée.
export function getIgnoredPartLabel(part: MassProgramPart): string | null {
  if (part.slides_count > 0) {
    return null;
  }

  return part.song
    ? 'Aucune section chantée : partie ignorée'
    : 'Aucun cantique : partie ignorée';
}

// Message d'un échec de la génération du PPTX : 422, la raison du back (messe
// sans cantique) ; 404, la messe a disparu ; 403, droit retiré ; sinon, un
// nouvel essai.
export function getPptxErrorMessage(error: unknown): string {
  if (isNotFoundError(error)) {
    return "Cette messe n'existe plus.";
  }

  if (isForbiddenError(error)) {
    return "Votre compte n'a pas accès aux messes.";
  }

  return (
    getValidationMessage(error, 'mass') ??
    'Impossible de générer le PPTX. Réessayez.'
  );
}
