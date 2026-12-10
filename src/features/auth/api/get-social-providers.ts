import { apiClient } from '@/lib/api-client';

import { parseSocialProvider } from '../social';
import type { SocialProvider } from '../types';

// Fournisseurs de connexion proposés (KAN-2) : ceux dont le back a les clés.
// Un nom que cet écran ne connaît pas (fournisseur ajouté plus tard côté back)
// est ignoré : il n'aurait ni libellé ni logo.
export async function getSocialProviders(): Promise<SocialProvider[]> {
  const { data } = await apiClient.get<{ data: unknown }>('/auth/providers');
  const names: unknown[] = Array.isArray(data.data) ? data.data : [];

  return names.flatMap((name) => {
    const provider = parseSocialProvider(name);

    return provider ? [provider] : [];
  });
}
