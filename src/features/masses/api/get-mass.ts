import { apiClient } from '@/lib/api-client';

import type { MassComposition } from '../types';

// Messe composée (KAN-7) : parties dans l'ordre, cantique et ordre de chant de
// chacune. La messe est désignée par son UUID (KAN-105).
export async function getMass(uuid: string): Promise<MassComposition> {
  const { data } = await apiClient.get<{ data: MassComposition }>(
    `/masses/${uuid}`,
  );

  return data.data;
}
