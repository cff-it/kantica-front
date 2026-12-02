import { apiClient } from '@/lib/api-client';

import type { UserPreferences } from '../types';

// Préférences du compte connecté (KAN-103), complétées par le back.
export async function getPreferences(): Promise<UserPreferences> {
  const { data } = await apiClient.get<{ data: UserPreferences }>(
    '/me/preferences',
  );

  return data.data;
}
