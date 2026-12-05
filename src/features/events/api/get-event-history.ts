import { apiClient } from '@/lib/api-client';

import type { EventHistoryPage } from '../types';

// Historique des modifications d'un événement (KAN-123) : une page de 20
// lignes, de la plus récente à la plus ancienne. Responsable ou droit « gérer
// les événements » (403 sinon, 404 pour un événement inconnu) ; sans « suivre
// les cotisations », le back écarte les lignes des paiements.
export async function getEventHistory(
  uuid: string,
  page: number,
): Promise<EventHistoryPage> {
  const { data } = await apiClient.get<EventHistoryPage>(
    `/events/${uuid}/history`,
    { params: { page } },
  );

  return data;
}
