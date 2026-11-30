import type { MassesQuery } from './types';

export const massKeys = {
  all: ['masses'] as const,
  lists: () => [...massKeys.all, 'list'] as const,
  list: (params: MassesQuery) => [...massKeys.lists(), params] as const,
};
