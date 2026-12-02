import { apiClient } from '@/lib/api-client';

import type { MassStatusChange, SettableMassStatus } from '../types';

// Statut du programme d'une messe (KAN-110) : brouillon ou prêt. La réponse
// porte le statut affiché.
export async function setMassStatus(
  uuid: string,
  status: SettableMassStatus,
): Promise<MassStatusChange> {
  const { data } = await apiClient.put<{ data: MassStatusChange }>(
    `/masses/${uuid}/status`,
    { status },
  );

  return data.data;
}
