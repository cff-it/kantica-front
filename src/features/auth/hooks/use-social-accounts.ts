import { useQuery } from '@tanstack/react-query';

import { getSocialAccounts } from '../api/get-social-accounts';
import { socialAccountKeys } from '../keys';

// « Comptes liés » du compte connecté (KAN-2).
export function useSocialAccounts() {
  return useQuery({
    queryKey: socialAccountKeys.list(),
    queryFn: getSocialAccounts,
  });
}
