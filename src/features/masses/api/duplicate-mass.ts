import { apiClient } from '@/lib/api-client';

import type { DuplicateMassVariables, Mass } from '../types';

// Duplication d'une messe (KAN-24) : le back crée la copie (parties, cantiques
// et ordre de chant de la source) et la renvoie ; le front ouvre ensuite sa
// composition.
export async function duplicateMass({
  sourceId,
  input,
}: DuplicateMassVariables): Promise<Mass> {
  const { data } = await apiClient.post<{ data: Mass }>(
    `/masses/${sourceId}/duplicate`,
    input,
  );

  return data.data;
}
