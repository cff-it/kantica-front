import { apiClient } from '@/lib/api-client';

import type {
  CreatedMass,
  Mass,
  MassInput,
  MassReadingsStatus,
} from '../types';

// Nouvelle messe (KAN-21) : le back la crée avec ses parties vides et renvoie la
// messe, dont le front ouvre ensuite la composition, et l'issue de ses lectures
// du jour (KAN-109, `meta.readings`).
export async function createMass(input: MassInput): Promise<CreatedMass> {
  const { data } = await apiClient.post<{
    data: Mass;
    meta?: { readings?: MassReadingsStatus };
  }>('/masses', input);

  return { mass: data.data, readings: data.meta?.readings ?? 'fetched' };
}
