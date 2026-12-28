import { apiClient } from '@/lib/api-client';

import type { DocumentDetail } from '../types';

// Un document et son contenu. 404 : inconnu, ou brouillon pour un membre.
export async function getDocument(uuid: string): Promise<DocumentDetail> {
  const { data } = await apiClient.get<{ data: DocumentDetail }>(
    `/documents/${uuid}`,
  );

  return data.data;
}
