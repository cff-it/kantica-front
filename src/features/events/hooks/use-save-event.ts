import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveEvent } from '../api/save-event';
import { eventKeys } from '../keys';

// « Nouvel événement » (sans `uuid`) et « Modifier l'événement » (avec). La
// réponse est la fiche : elle entre dans le cache, et listes, « À saisir » et
// fiches sont rechargées, comme le nombre d'événements de chaque lieu. Même
// après un échec : un événement supprimé entre-temps quitte les listes.
export function useSaveEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveEvent,
    networkMode: 'always',
    onSuccess: (event) => {
      queryClient.setQueryData(eventKeys.detail(event.uuid), event);
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: eventKeys.records() }),
        queryClient.invalidateQueries({ queryKey: eventKeys.places() }),
      ]),
  });
}
