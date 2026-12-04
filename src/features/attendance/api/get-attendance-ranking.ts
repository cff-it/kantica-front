import { apiClient } from '@/lib/api-client';

import type { Ranking } from '../types';

// Top 7 de la présence (KAN-3) : les membres qui ont le plus de présences aux
// répétitions (KAN-122) depuis le 1er janvier 2023, pour tous les rôles. Le
// back répond 403 pour un compte sans rôle.
export async function getAttendanceRanking(): Promise<Ranking> {
  const { data } = await apiClient.get<Ranking>('/rankings/attendance');

  return data;
}
