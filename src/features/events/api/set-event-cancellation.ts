import { apiClient } from '@/lib/api-client';

import type { EventDetail } from '../types';

// « Annuler l'événement » et « Rétablir l'événement » (KAN-117, droit « gérer
// les événements ») : la réponse est la fiche à jour.
export async function setEventCancellation({
  uuid,
  cancelled,
}: {
  uuid: string;
  cancelled: boolean;
}): Promise<EventDetail> {
  const { data } = await apiClient.put<{ data: EventDetail }>(
    `/events/${uuid}/cancellation`,
    { cancelled },
  );

  return data.data;
}
