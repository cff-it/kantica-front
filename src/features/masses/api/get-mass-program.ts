import { apiClient } from '@/lib/api-client';

import type { MassProgram } from '../types';

// Programme d'une messe (KAN-5) : parties numérotées, puis diapositives du PPTX
// dans l'ordre de projection.
export async function getMassProgram(id: number): Promise<MassProgram> {
  const { data } = await apiClient.get<{ data: MassProgram }>(
    `/masses/${id}/program`,
  );

  return data.data;
}
