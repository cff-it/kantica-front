import { apiClient } from '@/lib/api-client';

import type { MassShare, SettableMassStatus } from '../types';

// Statut du programme d'une messe (KAN-110) : brouillon ou prêt. La réponse
// porte le statut affiché et le jeton du lien (`null` pour un brouillon).
export async function setMassStatus(
  id: number,
  status: SettableMassStatus,
): Promise<MassShare> {
  const { data } = await apiClient.put<{ data: MassShare }>(
    `/masses/${id}/status`,
    { status },
  );

  return data.data;
}
