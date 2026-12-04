import { apiClient } from '@/lib/api-client';

// Suppression d'un externe (KAN-115).
export async function deleteExternal(id: number): Promise<void> {
  await apiClient.delete(`/externals/${id}`);
}
