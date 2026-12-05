import { apiClient } from '@/lib/api-client';

import type { EventsPage, EventsQuery } from '../types';

// Liste des événements (KAN-118), tous les rôles : « À venir » (les événements
// en cours d'abord) ou « Passés » (du plus récent), par type, 20 par page. Le
// back répond 422 pour un type inconnu ou une page au-delà de 100 000.
export async function getEvents(params: EventsQuery): Promise<EventsPage> {
  const { data } = await apiClient.get<EventsPage>('/events', { params });

  return data;
}
