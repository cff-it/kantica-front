import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignMassSong } from '../api/assign-mass-song';
import type { AssignMassSongVariables } from '../types';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
  reloadAfterCompositionError,
} from './composition-mutation';

export function useAssignMassSong(massUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: (variables: AssignMassSongVariables) =>
      assignMassSong(massUuid, variables),
    onSuccess: (mass) => applyCompositionResponse(queryClient, massUuid, mass),
    // La messe affichée peut être périmée (partie supprimée, 404) : rechargée.
    onError: () => reloadAfterCompositionError(queryClient, massUuid),
  });
}
