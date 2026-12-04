import { apiClient } from '@/lib/api-client';

import type { Commission } from '../types';

// Membres d'une commission (KAN-114, admin) : la liste complète des comptes
// (`id`, ceux de la liste des membres). Un compte inconnu donne un 422 sur
// `member_ids`.
export async function setCommissionMembers(
  id: number,
  memberIds: number[],
): Promise<Commission> {
  const { data } = await apiClient.put<{ data: Commission }>(
    `/commissions/${id}/members`,
    { member_ids: memberIds },
  );

  return data.data;
}
