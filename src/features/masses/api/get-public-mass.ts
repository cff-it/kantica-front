import { apiClient } from '@/lib/api-client';

import type { PublicMass, PublicMassLyrics } from '../types';

// Programme public d'une messe (KAN-11), sans connexion : par le jeton de son
// lien de partage (404 pour une messe privée ou un jeton inconnu).
export async function getPublicMass(token: string): Promise<PublicMass> {
  const { data } = await apiClient.get<{ data: PublicMass }>(
    `/public/masses/${token}`,
  );

  return data.data;
}

// Paroles d'un cantique du programme public, dans l'ordre de la messe.
export async function getPublicMassLyrics(
  token: string,
  partId: number,
): Promise<PublicMassLyrics> {
  const { data } = await apiClient.get<{ data: PublicMassLyrics }>(
    `/public/masses/${token}/parts/${partId}`,
  );

  return data.data;
}
