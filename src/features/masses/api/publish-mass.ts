import { apiClient } from '@/lib/api-client';

import type { MassShare } from '../types';

// Partage du programme d'une messe (KAN-11) : la messe devient publique ; la
// réponse porte le jeton de son lien, le même à chaque nouveau partage.
export async function publishMass(id: number): Promise<MassShare> {
  const { data } = await apiClient.post<{ data: MassShare }>(
    `/masses/${id}/publish`,
  );

  return data.data;
}
