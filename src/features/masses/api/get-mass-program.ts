import { apiClient } from '@/lib/api-client';

import type { MassProgram } from '../types';

// Programme d'une messe (KAN-5) : parties, puis diapositives du PPTX dans
// l'ordre de projection.
export async function getMassProgram(uuid: string): Promise<MassProgram> {
  const { data } = await apiClient.get<{ data: MassProgram }>(
    `/masses/${uuid}/program`,
  );

  return data.data;
}
