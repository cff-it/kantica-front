import { apiClient } from '@/lib/api-client';

import type { VoiceGroupTypes } from '../types';

// Types de voix de chaque pupitre (KAN-116), avec le droit « gérer les
// membres » : les quatre pupitres dans l'ordre S, A, T, B, et le nombre de
// fiches qui portent chaque type.
export async function getVoiceTypes(): Promise<VoiceGroupTypes[]> {
  const { data } = await apiClient.get<{ data: VoiceGroupTypes[] }>(
    '/voice-types',
  );

  return data.data;
}
