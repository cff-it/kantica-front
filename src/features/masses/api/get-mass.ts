import { apiClient } from '@/lib/api-client';

import type { MassComposition } from '../types';

// Messe composée (KAN-7) : parties dans l'ordre, cantique et ordre de chant de
// chacune.
export async function getMass(id: number): Promise<MassComposition> {
  const { data } = await apiClient.get<{ data: MassComposition }>(
    `/masses/${id}`,
  );

  return data.data;
}
