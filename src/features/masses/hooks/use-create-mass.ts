import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createMass } from '../api/create-mass';
import { massKeys } from '../keys';

export function useCreateMass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMass,
    // Même raison que `useLogin` : l'échec doit s'afficher tout de suite, même
    // hors ligne.
    networkMode: 'always',
    // La nouvelle messe entre dans l'un des onglets : les listes seront
    // rechargées. Pas d'attente : l'écran passe aussitôt à la composition.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: massKeys.lists() });
    },
  });
}
