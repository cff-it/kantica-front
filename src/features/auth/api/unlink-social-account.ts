import { apiClient } from '@/lib/api-client';

import type { SocialAccount, SocialProvider } from '../types';

// Délie le compte Google ou Facebook du compte connecté (KAN-2) : le back rend
// la liste à jour, et ferme les autres sessions du compte.
export async function unlinkSocialAccount(
  provider: SocialProvider,
): Promise<SocialAccount[]> {
  const { data } = await apiClient.delete<{ data: SocialAccount[] }>(
    `/me/social-accounts/${provider}`,
  );

  return data.data;
}
