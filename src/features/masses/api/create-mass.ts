import { apiClient } from '@/lib/api-client';

import type { Mass, MassInput } from '../types';

// Nouvelle messe (KAN-21) : le back la crée avec ses parties vides et renvoie la
// messe, dont le front ouvre ensuite la composition.
export async function createMass(input: MassInput): Promise<Mass> {
  const { data } = await apiClient.post<{ data: Mass }>('/masses', input);

  return data.data;
}
