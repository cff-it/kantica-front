import { apiClient } from '@/lib/api-client';

import type { DocumentDetail, DocumentInfoInput } from '../types';

export type UpdateDocumentInfoVariables = {
  uuid: string;
  info: DocumentInfoInput;
  // Version lue à l'ouverture du formulaire : dépassée, le back répond 409.
  version: number;
};

// Titre, description, catégorie et événement d'un document.
export async function updateDocumentInfo({
  uuid,
  info,
  version,
}: UpdateDocumentInfoVariables): Promise<DocumentDetail> {
  const { data } = await apiClient.put<{ data: DocumentDetail }>(
    `/documents/${uuid}`,
    { ...info, version },
  );

  return data.data;
}
