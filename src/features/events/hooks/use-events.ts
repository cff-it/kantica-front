import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getEvents } from '../api/get-events';
import { eventKeys } from '../keys';
import type { EventsQuery } from '../types';

// Liste « À venir » ou « Passés » (KAN-118). `enabled` est faux sur l'onglet
// « À saisir », qui a sa propre requête.
export function useEvents(query: EventsQuery, enabled = true) {
  return useQuery({
    queryKey: eventKeys.list(query),
    queryFn: () => getEvents(query),
    enabled,
    // Évite le clignotement de la liste lors d'un changement d'onglet, de type
    // ou de page.
    placeholderData: keepPreviousData,
    // Hors ligne, la requête part quand même : son échec affiche l'erreur et
    // « Réessayer » au lieu d'un chargement sans fin.
    networkMode: 'always',
  });
}
