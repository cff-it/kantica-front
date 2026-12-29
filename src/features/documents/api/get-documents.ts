import { apiClient } from '@/lib/api-client';

import type { ChoirDocument } from '../types';

// Tous les documents, par titre, sans pagination ; ceux d'un événement avec
// `eventUuid`. Les brouillons n'y sont que pour qui gère la documentation. La
// recherche et la catégorie se filtrent à l'écran.
export async function getDocuments(
  eventUuid?: string,
): Promise<ChoirDocument[]> {
  const { data } = await apiClient.get<{ data: ChoirDocument[] }>(
    '/documents',
    { params: { event: eventUuid } },
  );

  return data.data;
}
