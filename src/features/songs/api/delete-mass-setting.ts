import { apiClient } from '@/lib/api-client';

// Supprime une messe chantée (admin, KAN-99) : ses chants restent au
// répertoire, sans messe chantée. Réponse 204.
export async function deleteMassSetting(id: number): Promise<void> {
  await apiClient.delete(`/mass-settings/${id}`);
}
