import { apiClient } from '@/lib/api-client';

import type { LoginResponse, SocialLinkInput } from '../types';

// Lie l'identité gardée sous le ticket à un compte Kantica existant, puis le
// connecte (KAN-2).
export async function linkSocialAccount(
  input: SocialLinkInput,
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>(
    '/auth/social/link',
    input,
  );

  return data;
}
