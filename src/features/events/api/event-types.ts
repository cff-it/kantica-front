import { apiClient } from '@/lib/api-client';

import type { EventType, EventTypeInput } from '../types';

// Types d'événements (KAN-117), dans l'ordre de la chorale, masqués compris :
// tous les rôles (filtre de la liste, formulaire).
export async function getEventTypes(): Promise<EventType[]> {
  const { data } = await apiClient.get<{ data: EventType[] }>('/event-types');

  return data.data;
}

// « Réglages des événements » (droit « gérer les événements ») : la liste
// complète, dans l'ordre. Un type ne se supprime pas (il se masque) ; la
// répétition ne se masque pas. La réponse est la liste enregistrée.
export async function saveEventTypes(
  types: EventTypeInput[],
): Promise<EventType[]> {
  const { data } = await apiClient.put<{ data: EventType[] }>(
    '/event-types',
    { types },
  );

  return data.data;
}
