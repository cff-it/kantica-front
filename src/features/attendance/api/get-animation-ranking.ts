import { apiClient } from '@/lib/api-client';

import type { Ranking } from '../types';

// Top 3 de l'animation (KAN-26) : les membres qui ont animé le plus de messes
// depuis le 1er janvier 2023 (rôle de messe « Animation », choisi depuis la
// composition), pour tous les rôles. Même format que le Top 7.
export async function getAnimationRanking(): Promise<Ranking> {
  const { data } = await apiClient.get<Ranking>('/rankings/animation');

  return data;
}
