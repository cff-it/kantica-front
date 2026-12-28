import { apiClient } from '@/lib/api-client';

import type { DocumentDetail } from '../types';

export type ReplaceDocumentFileVariables = {
  uuid: string;
  file: File;
};

// Remplace le PDF d'un document importé (multipart, 10 Mo au plus).
export async function replaceDocumentFile({
  uuid,
  file,
}: ReplaceDocumentFileVariables): Promise<DocumentDetail> {
  const body = new FormData();
  body.append('file', file);

  const { data } = await apiClient.post<{ data: DocumentDetail }>(
    `/documents/${uuid}/file`,
    body,
  );

  return data.data;
}
