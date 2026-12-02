import type { SongsQuery } from './types';

export const songKeys = {
  all: ['songs'] as const,
  list: (params: SongsQuery) => [...songKeys.all, 'list', params] as const,
  detail: (id: number) => [...songKeys.all, 'detail', id] as const,
  // Catégories (KAN-95) : sous `all`, rechargées avec le répertoire.
  categories: () => [...songKeys.all, 'categories'] as const,
  // Libellés des strophes « autre » déjà utilisés (KAN-97).
  sectionLabels: () => [...songKeys.all, 'section-labels'] as const,
};
