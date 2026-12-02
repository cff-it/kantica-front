import { apiClient } from '@/lib/api-client';

import type { SongCategory, SongCategoryInput } from '../types';

// Ajoute une catégorie de l'ordinaire de la liturgie ou un thème (admin).
// Réponse 201.
export async function createSongCategory(
  input: SongCategoryInput,
): Promise<SongCategory> {
  const { data } = await apiClient.post<{ data: SongCategory }>(
    '/song-categories',
    input,
  );

  return data.data;
}
