import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removeMassSong } from '../api/remove-mass-song';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
  reloadAfterCompositionError,
} from './composition-mutation';

export function useRemoveMassSong(massUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: (partId: number) => removeMassSong(massUuid, partId),
    onSuccess: (mass) => applyCompositionResponse(queryClient, massUuid, mass),
    onError: () => reloadAfterCompositionError(queryClient, massUuid),
  });
}
