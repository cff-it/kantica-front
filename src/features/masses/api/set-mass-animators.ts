import { apiClient } from '@/lib/api-client';

import type { MassComposition } from '../types';

// Animateurs d'une messe (KAN-26, secrétaire et admin) : la liste complète des
// membres, qui remplace la précédente (vide : plus d'animateur). Renvoie la
// messe composée. Le back répond 403 pour un autre rôle, 404 pour une messe
// supprimée et 422 pour un membre inconnu.
export async function setMassAnimators(
  massUuid: string,
  memberIds: number[],
): Promise<MassComposition> {
  const { data } = await apiClient.put<{ data: MassComposition }>(
    `/masses/${massUuid}/animators`,
    { member_ids: memberIds },
  );

  return data.data;
}
