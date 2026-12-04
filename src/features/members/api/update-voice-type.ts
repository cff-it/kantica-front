import { apiClient } from '@/lib/api-client';

import type { VoiceType } from '../types';

// Renommage d'un type de voix (KAN-116, admin) : il reste dans son pupitre, et
// les fiches qui le portent le gardent sous son nouveau nom.
export async function updateVoiceType(
  id: number,
  name: string,
): Promise<VoiceType> {
  const { data } = await apiClient.put<{ data: VoiceType }>(
    `/voice-types/${id}`,
    { name },
  );

  return data.data;
}
