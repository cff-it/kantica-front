import { apiClient } from '@/lib/api-client';

import type { DocumentEvent } from '../types';

export type EventChoices = {
  upcoming: DocumentEvent[];
  past: DocumentEvent[];
};

async function getEvents(
  period: keyof EventChoices,
): Promise<DocumentEvent[]> {
  const { data } = await apiClient.get<{ data: DocumentEvent[] }>('/events', {
    params: { period, page: 1 },
  });

  return data.data;
}

// Événements proposés pour un document : les 20 prochains et les 20 derniers
// passés (première page de chaque liste). L'API de la documentation lit la liste
// elle-même : la feature des événements affiche déjà les documents, l'importer
// ici ferait une boucle.
export async function getEventChoices(): Promise<EventChoices> {
  const [upcoming, past] = await Promise.all([
    getEvents('upcoming'),
    getEvents('past'),
  ]);

  return { upcoming, past };
}
