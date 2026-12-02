import { apiClient } from '@/lib/api-client';

// Supprime un livret (admin, KAN-96) : les pages des chants dans ce livret
// partent avec lui, les chants restent. Réponse 204.
export async function deleteLibretto(id: number): Promise<void> {
  await apiClient.delete(`/libretti/${id}`);
}
