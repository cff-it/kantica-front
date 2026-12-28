import { apiClient } from '@/lib/api-client';

import type { DocumentDetail, DocumentInfoInput, DocumentNode } from '../types';

export type CreateDocumentVariables = {
  info: DocumentInfoInput;
  // Contenu repris d'un PDF ; absent, le document commence vide.
  content?: DocumentNode;
  // PDF importé tel quel (10 Mo au plus) ; absent, le document est rédigé.
  file?: File;
};

// Ajoute un document, toujours en brouillon (201) : rédigé, ou PDF importé
// (multipart).
export async function createDocument({
  info,
  content,
  file,
}: CreateDocumentVariables): Promise<DocumentDetail> {
  if (!file) {
    const { data } = await apiClient.post<{ data: DocumentDetail }>(
      '/documents',
      { ...info, content },
    );

    return data.data;
  }

  const body = new FormData();
  body.append('file', file);
  body.append('title', info.title);
  body.append('document_category_id', String(info.document_category_id));

  if (info.description) {
    body.append('description', info.description);
  }

  if (info.event_uuid) {
    body.append('event_uuid', info.event_uuid);
  }

  const { data } = await apiClient.post<{ data: DocumentDetail }>(
    '/documents',
    body,
  );

  return data.data;
}
