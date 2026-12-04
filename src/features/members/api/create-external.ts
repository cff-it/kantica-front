import { apiClient } from '@/lib/api-client';

import type { External, ExternalInput } from '../types';

// Ajout d'un externe (KAN-115) : nom et type obligatoires. Un membre de
// rattachement hors de la chorale donne un 422 sur `member_id`.
export async function createExternal(input: ExternalInput): Promise<External> {
  const { data } = await apiClient.post<{ data: External }>(
    '/externals',
    input,
  );

  return data.data;
}
