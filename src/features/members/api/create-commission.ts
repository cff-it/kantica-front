import { apiClient } from '@/lib/api-client';

import type { Commission, CommissionInput } from '../types';

// Ajout d'une commission (KAN-114, admin), sans membre ni droit. Nom unique
// sans tenir compte de la casse ni des accents : 422 sur `name` sinon.
export async function createCommission(
  input: CommissionInput,
): Promise<Commission> {
  const { data } = await apiClient.post<{ data: Commission }>(
    '/commissions',
    input,
  );

  return data.data;
}
