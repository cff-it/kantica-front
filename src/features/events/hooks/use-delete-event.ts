import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteEvent } from '../api/delete-event';
import { eventKeys } from '../keys';

// Suppression d'un événement (KAN-117). Réussie, listes et lieux (nombre
// d'événements) sont marqués périmés sans être relus tout de suite : la fiche,
// encore affichée le temps de revenir à la liste, répondrait 404 ; la liste se
// relit en s'affichant. Refusée (présences ou inscriptions arrivées
// entre-temps, événement déjà supprimé), la fiche est relue : elle ne propose
// plus la suppression, ou dit que l'événement n'existe plus.
export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEvent,
    networkMode: 'always',
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: eventKeys.records(),
          refetchType: 'none',
        }),
        queryClient.invalidateQueries({
          queryKey: eventKeys.places(),
          refetchType: 'none',
        }),
      ]),
    onError: () =>
      queryClient.invalidateQueries({ queryKey: eventKeys.records() }),
  });
}
