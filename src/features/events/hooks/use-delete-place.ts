import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deletePlace } from '../api/places';
import { eventKeys } from '../keys';

// Suppression d'un lieu qui ne sert à aucun événement (KAN-117) : la liste des
// lieux est rechargée, même après un échec (lieu déjà supprimé, ou qui sert
// depuis).
export function useDeletePlace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePlace,
    networkMode: 'always',
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: eventKeys.places() }),
  });
}
