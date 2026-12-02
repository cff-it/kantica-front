import type { MassesQuery } from './types';

export const massKeys = {
  all: ['masses'] as const,
  lists: () => [...massKeys.all, 'list'] as const,
  list: (params: MassesQuery) => [...massKeys.lists(), params] as const,
  // Messe composée (KAN-7).
  detail: (id: number) => [...massKeys.all, 'detail', id] as const,
  // Mutations de la composition d'une messe (KAN-7, KAN-17 : cantique choisi,
  // retiré, ordre de chant) : `isMutating` dit si une réponse plus récente est
  // attendue (voir `composition-mutation.ts`).
  composition: (id: number) => [...massKeys.all, 'composition', id] as const,
  // Changement de statut du programme (KAN-110) : les deux boutons de la
  // composition (mobile et web) partagent l'état de l'envoi.
  status: (id: number) => [...massKeys.all, 'status', id] as const,
  // Programme d'une messe (KAN-5) : parties numérotées et diapositives du PPTX.
  program: (id: number) => [...massKeys.all, 'program', id] as const,
  // Programme public (KAN-11), par le jeton du lien de partage.
  publicProgram: (token: string) =>
    [...massKeys.all, 'public', token] as const,
  publicLyrics: (token: string, partId: number) =>
    [...massKeys.publicProgram(token), 'parts', partId] as const,
};
