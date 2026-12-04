import { apiClient } from '@/lib/api-client';

import type { Commission } from '../types';

// Commissions de la chorale (KAN-114, admin), par nom : droits et membres de
// chacune.
export async function getCommissions(): Promise<Commission[]> {
  const { data } = await apiClient.get<{ data: Commission[] }>('/commissions');

  return data.data;
}
