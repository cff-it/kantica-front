import { apiClient } from '@/lib/api-client';

import type { SocialAccount, SocialCallbackInput } from '../types';

// Retour du fournisseur après une liaison (KAN-2) : le compte Google ou
// Facebook est lié au compte connecté, le back rend la liste à jour.
export async function completeSocialLink({
  provider,
  code,
  state,
}: SocialCallbackInput): Promise<SocialAccount[]> {
  const { data } = await apiClient.post<{ data: SocialAccount[] }>(
    `/me/social-accounts/${provider}/callback`,
    { code, state },
  );

  return data.data;
}
