import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removeMassSong } from '../api/remove-mass-song';
import { massKeys } from '../keys';

export function useRemoveMassSong(massId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (partId: number) => removeMassSong(massId, partId),
    networkMode: 'always',
    onSuccess: (mass) => {
      queryClient.setQueryData(massKeys.detail(massId), mass);
      void queryClient.invalidateQueries({ queryKey: massKeys.lists() });
    },
  });
}
