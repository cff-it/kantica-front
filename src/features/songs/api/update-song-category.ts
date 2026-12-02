import { apiClient } from '@/lib/api-client';

import type { SongCategory, UpdateSongCategoryVariables } from '../types';

// Modifie le nom, la couleur et la famille d'une catégorie (admin). Un temps
// liturgique ne se modifie pas (422).
export async function updateSongCategory({
  id,
  input,
}: UpdateSongCategoryVariables): Promise<SongCategory> {
  const { data } = await apiClient.put<{ data: SongCategory }>(
    `/song-categories/${id}`,
    input,
  );

  return data.data;
}
