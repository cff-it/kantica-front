import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveEventTypes } from '../api/event-types';
import { eventKeys } from '../keys';

// Enregistrement des types (KAN-117) : la liste enregistrée remplace celle du
// cache ; listes et fiches, qui montrent le nom et la couleur du type, sont
// rechargées.
export function useSaveEventTypes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveEventTypes,
    networkMode: 'always',
    onSuccess: (types) => {
      queryClient.setQueryData(eventKeys.types(), types);
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: eventKeys.types() }),
        queryClient.invalidateQueries({ queryKey: eventKeys.records() }),
      ]),
  });
}
