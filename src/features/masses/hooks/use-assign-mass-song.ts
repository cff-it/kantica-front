import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignMassSong } from '../api/assign-mass-song';
import type { AssignMassSongVariables } from '../types';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
  reloadAfterCompositionError,
} from './composition-mutation';

export function useAssignMassSong(massId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    ...getCompositionMutationOptions(massId),
    mutationFn: (variables: AssignMassSongVariables) =>
      assignMassSong(massId, variables),
    onSuccess: (mass) => applyCompositionResponse(queryClient, massId, mass),
    // La messe affichée peut être périmée (partie supprimée, 404) : rechargée.
    onError: () => reloadAfterCompositionError(queryClient, massId),
  });
}
