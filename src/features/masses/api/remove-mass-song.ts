import { apiClient } from '@/lib/api-client';

import type { MassComposition } from '../types';

// Cantique retiré d'une partie (KAN-7), avec son ordre de chant. Renvoie la
// messe composée.
export async function removeMassSong(
  massUuid: string,
  partId: number,
): Promise<MassComposition> {
  const { data } = await apiClient.delete<{ data: MassComposition }>(
    `/masses/${massUuid}/parts/${partId}/song`,
  );

  return data.data;
}
