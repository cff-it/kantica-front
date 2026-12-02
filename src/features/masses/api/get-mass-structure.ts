import { apiClient } from '@/lib/api-client';

import type { MassStructureElement } from '../types';

// Structure des messes de la chorale (KAN-107) : ses éléments, dans l'ordre.
export async function getMassStructure(): Promise<MassStructureElement[]> {
  const { data } = await apiClient.get<{ data: MassStructureElement[] }>(
    '/mass-structure',
  );

  return data.data;
}
