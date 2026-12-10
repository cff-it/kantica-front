import { apiClient } from '@/lib/api-client';

import type { SocialProvider, SocialRedirect } from '../types';

// Départ vers Google ou Facebook depuis la connexion ou l'inscription (KAN-2).
// `rerequest` redemande au fournisseur une permission déjà refusée (l'adresse,
// chez Facebook).
export async function startSocialLogin(
  provider: SocialProvider,
  rerequest: boolean,
): Promise<SocialRedirect> {
  const { data } = await apiClient.post<SocialRedirect>(
    `/auth/${provider}/redirect`,
    { rerequest },
  );

  return data;
}
