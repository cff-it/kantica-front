import type { QueryClient } from '@tanstack/react-query';

import { massKeys } from '../keys';
import type { MassSlide } from '../types';

// File commune des envois sur les diapositives d'une messe (KAN-125) : les
// enregistrements de l'éditeur et les actions (« Mettre à jour », « Garder »,
// « Supprimer », « Réinitialiser ») partent l'un après l'autre, dans l'ordre
// des gestes. « Mettre à jour » attend ainsi l'enregistrement en route de la
// même diapositive, qui ne peut plus passer après lui.
export function getSlidesScope(massUuid: string) {
  return { id: `mass-slides-${massUuid}` };
}

// Chaque réponse est la liste à jour : elle remplace celle du cache, après
// l'annulation d'une lecture en cours, dont la réponse périmée l'écraserait.
export async function applySlides(
  queryClient: QueryClient,
  massUuid: string,
  slides: MassSlide[],
) {
  await queryClient.cancelQueries({ queryKey: massKeys.slides(massUuid) });
  queryClient.setQueryData(massKeys.slides(massUuid), slides);
}
