import { apiClient } from '@/lib/api-client';

import type {
  CreatedMass,
  DuplicateMassVariables,
  Mass,
  MassReadingsStatus,
} from '../types';

// Duplication d'une messe (KAN-24) : le back crée la copie (parties, cantiques
// et ordre de chant de la source) et la renvoie ; le front ouvre ensuite sa
// composition.
export async function duplicateMass({
  sourceUuid,
  input,
}: DuplicateMassVariables): Promise<CreatedMass> {
  const { data } = await apiClient.post<{
    data: Mass;
    meta?: { readings?: MassReadingsStatus };
  }>(`/masses/${sourceUuid}/duplicate`, input);

  return { mass: data.data, readings: data.meta?.readings ?? 'fetched' };
}
