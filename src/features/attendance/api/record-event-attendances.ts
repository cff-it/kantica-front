import { apiClient } from '@/lib/api-client';

import type { AttendanceInput } from '../schemas';
import type { EventAttendance } from '../types';

// Enregistre les présences d'un événement : les listes complètes des membres et
// des externes présents (vides : personne). Le back ajoute les présences
// manquantes et supprime celles qui sont décochées ; l'appel est idempotent, ce
// qui permet de corriger une saisie. La réponse est la liste de saisie à jour.
export async function recordEventAttendances(
  uuid: string,
  input: AttendanceInput,
): Promise<EventAttendance> {
  const { data } = await apiClient.put<{ data: EventAttendance }>(
    `/events/${uuid}/attendances`,
    input,
  );

  return data.data;
}
