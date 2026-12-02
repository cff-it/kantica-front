import { apiClient } from '@/lib/api-client';

import type { LiturgicalDay, MassComposition } from '../types';

// Lectures du jour d'une messe (KAN-109) : récupérées de l'AELF par le back et
// copiées dans ses éléments ; la réponse est la messe composée. 503
// (`AELF_UNAVAILABLE`) si l'AELF ne répond pas, 422 sans lecture ce jour-là.
export async function fetchMassReadings(uuid: string): Promise<MassComposition> {
  const { data } = await apiClient.post<{ data: MassComposition }>(
    `/masses/${uuid}/readings`,
  );

  return data.data;
}

// Nom du jour selon l'AELF (KAN-109), proposé par « Nouvelle messe ». Une messe
// dominicale du samedi prend le dimanche.
export async function getLiturgicalDay(
  date: string,
  isSundayMass: boolean,
): Promise<LiturgicalDay> {
  const { data } = await apiClient.get<{ data: LiturgicalDay }>(
    `/liturgical-days/${date}`,
    { params: { is_sunday_mass: isSundayMass ? 1 : 0 } },
  );

  return data.data;
}
