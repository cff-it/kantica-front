import { apiClient } from '@/lib/api-client';

import type { Libretto, LibrettoInput } from '../types';

// Ajoute un livret (admin, KAN-96). Réponse 201.
export async function createLibretto(input: LibrettoInput): Promise<Libretto> {
  const { data } = await apiClient.post<{ data: Libretto }>(
    '/libretti',
    input,
  );

  return data.data;
}
