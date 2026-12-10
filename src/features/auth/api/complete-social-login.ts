import { apiClient } from '@/lib/api-client';

import type { SocialCallbackInput, SocialLoginResult } from '../types';

// Retour du fournisseur après une connexion (KAN-2) : le back échange le code
// et rend le jeton du compte lié à cette identité, ou la confirmation à
// demander quand aucun compte ne l'est.
export async function completeSocialLogin({
  provider,
  code,
  state,
}: SocialCallbackInput): Promise<SocialLoginResult> {
  const { data } = await apiClient.post<SocialLoginResult>(
    `/auth/${provider}/callback`,
    { code, state },
  );

  return data;
}
