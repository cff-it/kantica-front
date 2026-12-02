import { apiClient } from '@/lib/api-client';

import type { MassStructureElement, MassStructureElementInput } from '../types';

// Structure des messes (KAN-107, admin et secrétaire) : la liste complète, dans
// l'ordre. Renvoie la structure enregistrée.
export async function updateMassStructure(
  elements: MassStructureElementInput[],
): Promise<MassStructureElement[]> {
  const { data } = await apiClient.put<{ data: MassStructureElement[] }>(
    '/mass-structure',
    { elements },
  );

  return data.data;
}
