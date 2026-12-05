import { useInfiniteQuery } from '@tanstack/react-query';

import { getEventHistory } from '../api/get-event-history';
import { selectEventHistory } from '../history';
import { eventKeys } from '../keys';

// Historique des modifications d'un événement (KAN-123), chargé quand son bloc
// s'ouvre, puis page par page au défilement. `select` en fait une seule liste,
// sans doublon. Relu à chaque ouverture du bloc (`refetchOnMount`) : la
// suppression d'un externe, faite depuis « Externes », y écrit sans recharger
// les fiches, et d'autres personnes modifient l'événement entre-temps.
export function useEventHistory(uuid: string) {
  return useInfiniteQuery({
    queryKey: eventKeys.history(uuid),
    queryFn: ({ pageParam }) => getEventHistory(uuid, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.meta.current_page < lastPage.meta.last_page
        ? lastPage.meta.current_page + 1
        : undefined,
    select: selectEventHistory,
    refetchOnMount: 'always',
    // Hors ligne, l'erreur et « Réessayer » s'affichent au lieu d'un
    // chargement sans fin, comme les autres listes.
    networkMode: 'always',
  });
}
