import { apiClient } from '@/lib/api-client';

import type { ChoirSettings, ChoirSettingsInput } from '../types';

// Réglages de la chorale (KAN-106) : lus par les trois rôles.
export async function getChoirSettings(): Promise<ChoirSettings> {
  const { data } = await apiClient.get<{ data: ChoirSettings }>(
    '/choir-settings',
  );

  return data.data;
}

// Admin et secrétaire : seules les clés envoyées changent ; la réponse donne
// tous les réglages.
export async function updateChoirSettings(
  input: ChoirSettingsInput,
): Promise<ChoirSettings> {
  const { data } = await apiClient.patch<{ data: ChoirSettings }>(
    '/choir-settings',
    input,
  );

  return data.data;
}
