import { apiClient } from '@/lib/api-client';

// Suppression d'un type de voix (KAN-116, admin) : les fiches qui le portaient
// le perdent, leur pupitre reste.
export async function deleteVoiceType(id: number): Promise<void> {
  await apiClient.delete(`/voice-types/${id}`);
}
