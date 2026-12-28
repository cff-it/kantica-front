import { apiClient } from '@/lib/api-client';

import type { DocumentCategory } from '../types';

export async function getDocumentCategories(): Promise<DocumentCategory[]> {
  const { data } = await apiClient.get<{ data: DocumentCategory[] }>(
    '/document-categories',
  );

  return data.data;
}
