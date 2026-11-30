import type { MassesQuery } from './types';

export const massKeys = {
  all: ['masses'] as const,
  lists: () => [...massKeys.all, 'list'] as const,
  list: (params: MassesQuery) => [...massKeys.lists(), params] as const,
  // Messe composée (KAN-7).
  detail: (id: number) => [...massKeys.all, 'detail', id] as const,
  // Mutations de l'ordre de chant d'une messe (KAN-17) : `useIsMutating` sait
  // si une réponse plus récente est attendue.
  sectionOrder: (id: number) => [...massKeys.all, 'section-order', id] as const,
};
