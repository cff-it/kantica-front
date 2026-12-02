import { apiClient } from '@/lib/api-client';

import type { MassComposition, SetMassSectionOrderVariables } from '../types';

// Ordre de chant du cantique d'une partie (KAN-17) : la liste complète, qui
// remplace la précédente. Renvoie la messe composée.
export async function setMassSectionOrder(
  massUuid: string,
  { partId, items }: SetMassSectionOrderVariables,
): Promise<MassComposition> {
  const { data } = await apiClient.put<{ data: MassComposition }>(
    `/masses/${massUuid}/parts/${partId}/sections`,
    { items },
  );

  return data.data;
}
