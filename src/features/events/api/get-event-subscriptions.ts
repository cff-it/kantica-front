import { apiClient } from '@/lib/api-client';

import type { EventSubscriptionsResponse } from '../types';

// Liste des inscrits d'un événement (KAN-119) : son responsable et le droit
// « gérer les événements » (403 sinon, 404 pour un événement inconnu).
export async function getEventSubscriptions(
  uuid: string,
): Promise<EventSubscriptionsResponse> {
  const { data } = await apiClient.get<EventSubscriptionsResponse>(
    `/events/${uuid}/subscriptions`,
  );

  return data;
}
