import { apiClient } from '@/lib/api-client';

import type { DocumentDetail } from '../types';

export type ReplaceDocumentFileVariables = {
  uuid: string;
  // Version affichée : dépassée, le back répond 409.
  version: number;
  file: File;
};

// Remplace le PDF d'un document importé (multipart, 10 Mo au plus).
export async function replaceDocumentFile({
  uuid,
  version,
  file,
}: ReplaceDocumentFileVariables): Promise<DocumentDetail> {
  const body = new FormData();
  body.append('file', file);
  body.append('version', String(version));

  const { data } = await apiClient.post<{ data: DocumentDetail }>(
    `/documents/${uuid}/file`,
    body,
  );

  return data.data;
}
