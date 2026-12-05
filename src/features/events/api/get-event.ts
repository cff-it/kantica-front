import { apiClient } from '@/lib/api-client';

import type { EventDetail } from '../types';

// Fiche d'un événement (KAN-118), tous les rôles ; 404 pour un UUID inconnu.
export async function getEvent(uuid: string): Promise<EventDetail> {
  const { data } = await apiClient.get<{ data: EventDetail }>(
    `/events/${uuid}`,
  );

  return data.data;
}
