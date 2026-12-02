import { apiClient } from '@/lib/api-client';

import type { MassSetting, MassSettingInput } from '../types';

// Ajoute une messe chantée (admin, KAN-99). Réponse 201.
export async function createMassSetting(
  input: MassSettingInput,
): Promise<MassSetting> {
  const { data } = await apiClient.post<{ data: MassSetting }>(
    '/mass-settings',
    input,
  );

  return data.data;
}
