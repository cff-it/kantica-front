import { apiClient } from '@/lib/api-client';

import type {
  AddMassPartInput,
  MassComposition,
  UpdateMassPartInput,
} from '../types';

// Éléments d'une messe (KAN-107) : ajout (en dernier), libellé et texte,
// retrait, ordre. Chaque réponse est la messe composée.

export async function addMassPart(
  uuid: string,
  input: AddMassPartInput,
): Promise<MassComposition> {
  const { data } = await apiClient.post<{ data: MassComposition }>(
    `/masses/${uuid}/parts`,
    input,
  );

  return data.data;
}

export async function updateMassPart(
  uuid: string,
  partId: number,
  input: UpdateMassPartInput,
): Promise<MassComposition> {
  const { data } = await apiClient.put<{ data: MassComposition }>(
    `/masses/${uuid}/parts/${partId}`,
    input,
  );

  return data.data;
}

export async function removeMassPart(
  uuid: string,
  partId: number,
): Promise<MassComposition> {
  const { data } = await apiClient.delete<{ data: MassComposition }>(
    `/masses/${uuid}/parts/${partId}`,
  );

  return data.data;
}

export async function setMassPartOrder(
  uuid: string,
  partIds: number[],
): Promise<MassComposition> {
  const { data } = await apiClient.put<{ data: MassComposition }>(
    `/masses/${uuid}/parts/order`,
    { part_ids: partIds },
  );

  return data.data;
}
