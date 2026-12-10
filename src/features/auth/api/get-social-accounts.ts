import { apiClient } from '@/lib/api-client';

import type { SocialAccount } from '../types';

// « Comptes liés » du compte connecté (KAN-2) : une ligne par fournisseur
// proposé, et par fournisseur qui porte encore un compte lié.
export async function getSocialAccounts(): Promise<SocialAccount[]> {
  const { data } = await apiClient.get<{ data: SocialAccount[] }>(
    '/me/social-accounts',
  );

  return data.data;
}
