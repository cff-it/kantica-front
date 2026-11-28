import { apiClient } from '@/lib/api-client';

import type { EventAttendance } from '../types';

// Liste de saisie d'un événement (secrétaire, admin) : tous les membres actifs,
// avec leur case cochée, triés par nom puis prénom. Le back répond 404 pour un
// événement inconnu et 403 pour un autre rôle.
export async function getEventAttendances(
  eventId: number,
): Promise<EventAttendance> {
  const { data } = await apiClient.get<{ data: EventAttendance }>(
    `/events/${eventId}/attendances`,
  );

  return data.data;
}
