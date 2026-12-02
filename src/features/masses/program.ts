import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { formatMassShortDate } from './composition';
import type {
  LiturgicalCycle,
  MassProgramPart,
  ProgramSkipReason,
} from './types';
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

// Pourquoi un élément n'est pas projeté (KAN-112), dit dans l'aperçu.
const SKIP_REASONS: Record<ProgramSkipReason, string> = {
  no_song: 'Aucun chant choisi : non projeté',
  no_section: 'Aucune strophe chantée : non projeté',
  reading: 'Lecture : jamais projetée',
  not_projected: 'Non projeté : cochez « Projeter » dans la composition',
  no_text: '« Projeter » est coché, mais aucun texte n\'est saisi',
  no_refrain:
    'Ni chant ni refrain : choisissez un chant ou récupérez les lectures du jour',
  not_projectable: 'Ne se projette pas',
};

// Raisons qui demandent une action (un chant, une strophe, un texte, un refrain
// manquent) : l'élément est signalé. Une lecture, une annonce non cochée ou un
// élément qui ne se projette pas sont attendus : sans signal.
const ACTIONABLE_REASONS: readonly ProgramSkipReason[] = [
  'no_song',
  'no_section',
  'no_text',
  'no_refrain',
];

// Élément que le PPTX ne projette pas (aucune diapositive) : la raison, à la
// place du résumé. `null` pour un élément projeté.
export function getIgnoredPartLabel(part: MassProgramPart): string | null {
  if (part.slides_count > 0) {
    return null;
  }

  if (part.skip_reason) {
    return SKIP_REASONS[part.skip_reason] ?? 'Non projeté';
  }

  return part.song
    ? 'Aucune strophe chantée : non projeté'
    : 'Aucun chant choisi : non projeté';
}

// L'élément non projeté demande-t-il une action ? (fond ambré de l'aperçu)
export function isActionableSkip(part: MassProgramPart): boolean {
  return (
    part.slides_count === 0 &&
    (part.skip_reason === null || ACTIONABLE_REASONS.includes(part.skip_reason))
  );
}

// Élément projeté sans strophe chantée (KAN-112) : le refrain du psaume, ou le
// texte d'une annonce, d'une prière ou d'une antienne cochée. Aussi quand son
// chant n'a aucune strophe cochée (résumé vide) : seul son texte est projeté.
export function getProjectedTextLabel(part: MassProgramPart): string | null {
  if (part.slides_count === 0 || (part.song && part.summary)) {
    return null;
  }

  const count = `${part.slides_count} ${part.slides_count > 1 ? 'diapositives' : 'diapositive'}`;

  return part.kind === 'lecture'
    ? `Refrain projeté · ${count}`
    : `Texte projeté · ${count}`;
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
