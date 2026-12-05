import { apiClient } from '@/lib/api-client';

import type { EventDetail, EventInput } from '../types';

// « Nouvel événement » (`POST`, 201) et « Modifier l'événement » (`PUT`, la
// fiche complète : un champ facultatif absent est effacé), droit « gérer les
// événements » (KAN-117). La réponse est la fiche ; 422 par champ
// (`event_type_id`, `name`, `date_start`, `date_end`, `place_id`,
// `manager_id`).
export async function saveEvent({
  uuid,
  input,
}: {
  uuid?: string;
  input: EventInput;
}): Promise<EventDetail> {
  const { data } = uuid
    ? await apiClient.put<{ data: EventDetail }>(`/events/${uuid}`, input)
    : await apiClient.post<{ data: EventDetail }>('/events', input);

  return data.data;
}
