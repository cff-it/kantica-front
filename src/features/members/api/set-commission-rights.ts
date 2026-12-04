import { apiClient } from '@/lib/api-client';
import type { Right } from '@/types';

import type { Commission } from '../types';

// Droits d'une commission (KAN-114, admin) : la liste complète.
export async function setCommissionRights(
  id: number,
  rights: Right[],
): Promise<Commission> {
  const { data } = await apiClient.put<{ data: Commission }>(
    `/commissions/${id}/rights`,
    { rights },
  );

  return data.data;
}
