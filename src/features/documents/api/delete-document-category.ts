import { apiClient } from '@/lib/api-client';

// 422 (`category`) : catégorie qui a encore des documents, ou « Événementiel ».
export async function deleteDocumentCategory(id: number): Promise<void> {
  await apiClient.delete(`/document-categories/${id}`);
}
