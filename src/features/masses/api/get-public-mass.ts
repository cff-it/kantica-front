import { apiClient } from '@/lib/api-client';

import type { PublicMass, PublicMassLink, PublicMassLyrics } from '../types';

// Programme d'une messe lu sans connexion (KAN-11), par l'UUID de la messe
// (KAN-105) : 404 pour un UUID inconnu, et pour un brouillon avec le code
// `MASS_NOT_PUBLISHED` (`isMassNotPublishedError`). L'UUID vient de l'adresse,
// déjà contrôlé (`parseMassUuid`).
export async function getPublicMass(uuid: string): Promise<PublicMass> {
  const { data } = await apiClient.get<{ data: PublicMass }>(
    `/public/masses/${uuid}`,
  );

  return data.data;
}

// Paroles d'un chant du programme public, dans l'ordre de la messe.
export async function getPublicMassLyrics(
  uuid: string,
  partId: number,
): Promise<PublicMassLyrics> {
  const { data } = await apiClient.get<{ data: PublicMassLyrics }>(
    `/public/masses/${uuid}/parts/${partId}`,
  );

  return data.data;
}

// Ancien lien de partage (KAN-11, `/public/masses/{jeton}`) : l'UUID de sa
// messe, pour aller à sa nouvelle adresse (KAN-105). Le jeton vient de
// l'adresse : il est encodé, un lien trafiqué ne change pas la route appelée.
export async function getLegacyMassLink(token: string): Promise<PublicMassLink> {
  const { data } = await apiClient.get<{ data: PublicMassLink }>(
    `/public/masses/${encodeURIComponent(token)}`,
  );

  return data.data;
}
