import { apiClient } from '@/lib/api-client';

// Supprime un document et son PDF, définitivement.
export async function deleteDocument(uuid: string): Promise<void> {
  await apiClient.delete(`/documents/${uuid}`);
}
