import { apiClient } from '@/lib/api-client';

import type { DocumentDetail } from '../types';

export type SetDocumentPublicationVariables = {
  uuid: string;
  published: boolean;
};

// Publie un document, ou le repasse en brouillon. 422 (`published`) : document
// encore vide.
export async function setDocumentPublication({
  uuid,
  published,
}: SetDocumentPublicationVariables): Promise<DocumentDetail> {
  const { data } = await apiClient.put<{ data: DocumentDetail }>(
    `/documents/${uuid}/publication`,
    { published },
  );

  return data.data;
}
