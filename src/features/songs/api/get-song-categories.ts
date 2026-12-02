import { apiClient } from '@/lib/api-client';

import type { SongCategory } from '../types';

// Catégories de chants (KAN-95), dans l'ordre de l'écran « Catégories » : temps
// liturgiques dans l'ordre de l'année, puis ordinaire de la liturgie et thèmes
// dans l'ordre de leur création. Chacune avec son nombre de chants.
export async function getSongCategories(): Promise<SongCategory[]> {
  const { data } = await apiClient.get<{ data: SongCategory[] }>(
    '/song-categories',
  );

  return data.data;
}
