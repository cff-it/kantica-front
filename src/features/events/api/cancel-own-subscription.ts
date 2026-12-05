import { apiClient } from '@/lib/api-client';

import type { EventDetail } from '../types';

// « Annuler mon inscription » (KAN-119) : message obligatoire, envoyé au
// responsable par courriel ; possible jusqu'au début de l'événement. La
// réponse est la fiche ; 422 sur `message` ou sur `subscription` (aucune
// inscription en cours, événement commencé ou annulé).
export async function cancelOwnSubscription({
  uuid,
  message,
}: {
  uuid: string;
  message: string;
}): Promise<EventDetail> {
  const { data } = await apiClient.put<{ data: EventDetail }>(
    `/events/${uuid}/subscription/cancellation`,
    { message },
  );

  return data.data;
}
