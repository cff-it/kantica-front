import { apiClient } from '@/lib/api-client';

import type { PublicMass, PublicMassLyrics } from '../types';

// Programme public d'une messe (KAN-11), sans connexion : par le jeton de son
// lien de partage (404 pour une messe privée ou un jeton inconnu). Le jeton
// vient de l'adresse : il est encodé, un lien trafiqué ne change pas la route
// appelée (revue de la PR).
export async function getPublicMass(token: string): Promise<PublicMass> {
  const { data } = await apiClient.get<{ data: PublicMass }>(
    `/public/masses/${encodeURIComponent(token)}`,
  );

  return data.data;
}

// Paroles d'un cantique du programme public, dans l'ordre de la messe.
export async function getPublicMassLyrics(
  token: string,
  partId: number,
): Promise<PublicMassLyrics> {
  const { data } = await apiClient.get<{ data: PublicMassLyrics }>(
    `/public/masses/${encodeURIComponent(token)}/parts/${partId}`,
  );

  return data.data;
}
