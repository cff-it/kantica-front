import { apiClient } from '@/lib/api-client';

import type { Libretto, UpdateLibrettoVariables } from '../types';

// Modifie le nom et la couleur d'un livret (admin, KAN-96) : les pages des
// chants restent.
export async function updateLibretto({
  id,
  input,
}: UpdateLibrettoVariables): Promise<Libretto> {
  const { data } = await apiClient.put<{ data: Libretto }>(
    `/libretti/${id}`,
    input,
  );

  return data.data;
}
