import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setEventCancellation } from '../api/set-event-cancellation';
import { eventKeys } from '../keys';

// « Annuler l'événement » et « Rétablir l'événement » (KAN-117) : la fiche à
// jour entre dans le cache ; listes et « À saisir » (un événement annulé n'a
// pas de présences à saisir) sont rechargées.
export function useSetEventCancellation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setEventCancellation,
    networkMode: 'always',
    onSuccess: (event) => {
      queryClient.setQueryData(eventKeys.detail(event.uuid), event);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: eventKeys.records() }),
  });
}
