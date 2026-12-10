import { useQuery } from '@tanstack/react-query';

import { getSocialProviders } from '../api/get-social-providers';
import { authKeys } from '../keys';

// Fournisseurs de connexion proposés (KAN-2) : ceux dont le back a les clés.
// Ils changent avec la configuration du back, pas d'un instant à l'autre.
export function useSocialProviders() {
  return useQuery({
    queryKey: authKeys.socialProviders(),
    queryFn: getSocialProviders,
    staleTime: 5 * 60_000,
  });
}
