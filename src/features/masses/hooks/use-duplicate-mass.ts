import { useMutation, useQueryClient } from '@tanstack/react-query';

import { duplicateMass } from '../api/duplicate-mass';
import { massKeys } from '../keys';

export function useDuplicateMass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: duplicateMass,
    // Comme `useCreateMass` : l'échec doit s'afficher tout de suite, même hors
    // ligne.
    networkMode: 'always',
    // La copie entre dans l'un des onglets ; une source disparue (404) en sort.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: massKeys.lists() });
    },
  });
}
