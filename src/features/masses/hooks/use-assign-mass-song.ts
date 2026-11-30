import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignMassSong } from '../api/assign-mass-song';
import { massKeys } from '../keys';
import type { AssignMassSongVariables } from '../types';

export function useAssignMassSong(massId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: AssignMassSongVariables) =>
      assignMassSong(massId, variables),
    networkMode: 'always',
    // La réponse est la messe composée : elle remplace celle du cache. Les
    // listes (colonne « Chants ») seront rechargées.
    onSuccess: (mass) => {
      queryClient.setQueryData(massKeys.detail(massId), mass);
      void queryClient.invalidateQueries({ queryKey: massKeys.lists() });
    },
  });
}
