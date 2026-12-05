import { apiClient } from '@/lib/api-client';

import type { EventAttendance } from '../types';

// Liste de saisie d'un événement (droit « saisir les présences ») : tous les
// membres actifs, avec leur case cochée, triés par nom puis prénom. Le back
// répond 404 pour un événement inconnu, 403 sans le droit et 422 (`event`)
// avant le jour de l'événement ou pour un événement annulé.
export async function getEventAttendances(
  uuid: string,
): Promise<EventAttendance> {
  const { data } = await apiClient.get<{ data: EventAttendance }>(
    `/events/${uuid}/attendances`,
  );

  return data.data;
}
