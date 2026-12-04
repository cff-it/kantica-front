import { apiClient } from '@/lib/api-client';

import type { External, ExternalInput } from '../types';

// Modification d'un externe (KAN-115) : la fiche est remplacée entièrement, un
// champ facultatif à `null` est effacé.
export async function updateExternal(
  id: number,
  input: ExternalInput,
): Promise<External> {
  const { data } = await apiClient.put<{ data: External }>(
    `/externals/${id}`,
    input,
  );

  return data.data;
}
