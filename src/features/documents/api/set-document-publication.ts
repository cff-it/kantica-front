import { apiClient } from '@/lib/api-client';

import type { DocumentDetail } from '../types';

export type SetDocumentPublicationVariables = {
  uuid: string;
  // Version affichée : dépassée, le back répond 409.
  version: number;
  published: boolean;
};

// Publie un document, ou le repasse en brouillon. 422 (`published`) : document
// encore vide.
export async function setDocumentPublication({
  uuid,
  version,
  published,
}: SetDocumentPublicationVariables): Promise<DocumentDetail> {
  const { data } = await apiClient.put<{ data: DocumentDetail }>(
    `/documents/${uuid}/publication`,
    { published, version },
  );

  return data.data;
}
