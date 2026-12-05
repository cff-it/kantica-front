import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelOwnSubscription } from '../api/cancel-own-subscription';
import { eventKeys } from '../keys';

// « Annuler mon inscription » (KAN-119) : même rechargement qu'une
// inscription (`useSaveOwnSubscription`).
export function useCancelOwnSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelOwnSubscription,
    networkMode: 'always',
    onSuccess: (event) => {
      queryClient.setQueryData(eventKeys.detail(event.uuid), event);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: eventKeys.records() }),
  });
}
