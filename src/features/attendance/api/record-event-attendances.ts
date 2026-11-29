import { apiClient } from '@/lib/api-client';

import type { EventAttendance } from '../types';

// Enregistre les présences d'un événement : la liste complète des membres
// présents (vide : personne). Le back ajoute les présences manquantes et
// supprime celles qui sont décochées ; l'appel est idempotent, ce qui permet de
// corriger une saisie. La réponse est la liste de saisie à jour.
export async function recordEventAttendances(
  eventId: number,
  presentMemberIds: number[],
): Promise<EventAttendance> {
  const { data } = await apiClient.put<{ data: EventAttendance }>(
    `/events/${eventId}/attendances`,
    { present_member_ids: presentMemberIds },
  );

  return data.data;
}
