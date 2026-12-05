import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveOwnSubscription } from '../api/save-own-subscription';
import { eventKeys } from '../keys';

// « S'inscrire », « Modifier mon inscription » et « Me réinscrire » (KAN-119) :
// la fiche renvoyée entre dans le cache ; listes (« Inscrit ») et liste des
// inscrits sont rechargées, même après un échec (inscriptions fermées
// entre-temps : la fiche relue le dit).
export function useSaveOwnSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveOwnSubscription,
    networkMode: 'always',
    onSuccess: (event) => {
      queryClient.setQueryData(eventKeys.detail(event.uuid), event);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: eventKeys.records() }),
  });
}
