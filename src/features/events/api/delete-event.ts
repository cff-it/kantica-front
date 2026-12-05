import { apiClient } from '@/lib/api-client';

// Suppression d'un événement (KAN-117, droit « gérer les événements ») : 204 ;
// 422 (`event`) s'il a des présences, des inscriptions ou des paiements.
export async function deleteEvent(uuid: string): Promise<void> {
  await apiClient.delete(`/events/${uuid}`);
}
