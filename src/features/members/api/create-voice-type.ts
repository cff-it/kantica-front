import { apiClient } from '@/lib/api-client';

import type { VoiceType, VoiceTypeInput } from '../types';

// Ajout d'un type de voix dans un pupitre (KAN-116, admin) : il prend la
// dernière place de la liste. Nom unique dans le pupitre, sans tenir compte de
// la casse ni des accents : 422 sur `name` sinon.
export async function createVoiceType(
  input: VoiceTypeInput,
): Promise<VoiceType> {
  const { data } = await apiClient.post<{ data: VoiceType }>(
    '/voice-types',
    input,
  );

  return data.data;
}
