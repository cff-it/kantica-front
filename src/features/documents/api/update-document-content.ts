import { apiClient } from '@/lib/api-client';

import type { DocumentDetail, DocumentNode } from '../types';

export type UpdateDocumentContentVariables = {
  uuid: string;
  content: DocumentNode;
  // Version sur laquelle le texte a été modifié : dépassée, le back répond 409.
  version: number;
};

// Enregistre le texte d'un document rédigé.
export async function updateDocumentContent({
  uuid,
  content,
  version,
}: UpdateDocumentContentVariables): Promise<DocumentDetail> {
  const { data } = await apiClient.put<{ data: DocumentDetail }>(
    `/documents/${uuid}/content`,
    { content, version },
  );

  return data.data;
}
