import { apiClient } from '@/lib/api-client';

import type { SocialProvider, SocialRedirect } from '../types';

// Départ vers Google ou Facebook pour lier un compte au compte connecté
// (KAN-2).
export async function startSocialLink(
  provider: SocialProvider,
): Promise<SocialRedirect> {
  const { data } = await apiClient.post<SocialRedirect>(
    `/me/social-accounts/${provider}/redirect`,
  );

  return data;
}
