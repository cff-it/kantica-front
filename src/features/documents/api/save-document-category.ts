import { apiClient } from '@/lib/api-client';

import type { DocumentCategory } from '../types';

export type SaveDocumentCategoryVariables = {
  // Catégorie à renommer ; absente pour un ajout.
  id?: number;
  name: string;
};

export async function saveDocumentCategory({
  id,
  name,
}: SaveDocumentCategoryVariables): Promise<DocumentCategory> {
  const { data } =
    id === undefined
      ? await apiClient.post<{ data: DocumentCategory }>(
          '/document-categories',
          { name },
        )
      : await apiClient.put<{ data: DocumentCategory }>(
          `/document-categories/${id}`,
          { name },
        );

  return data.data;
}
