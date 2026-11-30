import type { SongsQuery } from './types';

export const songKeys = {
  all: ['songs'] as const,
  list: (params: SongsQuery) => [...songKeys.all, 'list', params] as const,
  detail: (id: number) => [...songKeys.all, 'detail', id] as const,
  // Thèmes liturgiques (KAN-23) : sous `all`, rechargés avec le répertoire.
  themes: () => [...songKeys.all, 'themes'] as const,
};
