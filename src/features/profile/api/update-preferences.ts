import { apiClient } from '@/lib/api-client';

import type { UserPreferences, UserPreferencesInput } from '../types';

// Seules les clés envoyées changent ; la réponse est l'ensemble à jour.
export async function updatePreferences(
  input: UserPreferencesInput,
): Promise<UserPreferences> {
  const { data } = await apiClient.patch<{ data: UserPreferences }>(
    '/me/preferences',
    input,
  );

  return data.data;
}
