import { apiClient } from '@/lib/api-client';

import type { Commission, CommissionInput } from '../types';

// Renommage d'une commission (KAN-114, admin) : membres et droits restent.
export async function updateCommission(
  id: number,
  input: CommissionInput,
): Promise<Commission> {
  const { data } = await apiClient.put<{ data: Commission }>(
    `/commissions/${id}`,
    input,
  );

  return data.data;
}
