import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createEvent } from '../api/create-event';
import { attendanceKeys } from '../keys';

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEvent,
    // Même raison que `useLogin` : l'échec doit s'afficher tout de suite, même
    // hors ligne.
    networkMode: 'always',
    // Le nouvel événement entre dans « À saisir » ou « À venir » et change les
    // totaux : l'aperçu est rechargé. Le bouton reste en chargement jusque-là.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: attendanceKeys.overviews() }),
  });
}
