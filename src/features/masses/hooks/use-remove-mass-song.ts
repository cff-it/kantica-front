import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removeMassSong } from '../api/remove-mass-song';
import { massKeys } from '../keys';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
} from './composition-mutation';

export function useRemoveMassSong(massId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    ...getCompositionMutationOptions(massId),
    mutationFn: (partId: number) => removeMassSong(massId, partId),
    onSuccess: (mass) => applyCompositionResponse(queryClient, massId, mass),
    onError: () =>
      queryClient.invalidateQueries({ queryKey: massKeys.detail(massId) }),
  });
}
