import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { attendanceKeys } from '@/features/attendance';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { setMassAnimators } from '../api/set-mass-animators';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
  reloadAfterCompositionError,
} from './composition-mutation';

function getAnimatorsErrorMessage(error: unknown): string {
  if (isNotFoundError(error)) {
    return "Cette messe n'existe plus.";
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de choisir l'animation de cette messe.";
  }

  return (
    getValidationMessage(error, 'member_ids') ??
    "Impossible d'enregistrer l'animation. Réessayez."
  );
}

// Animateurs d'une messe (KAN-26). Même file que les autres envois de la
// composition (la réponse est la messe composée, voir
// `composition-mutation.ts`) ; le Top 3 de l'animation est rechargé. Les
// toasts sont posés ici : ils s'affichent même si l'écran est quitté pendant
// l'envoi.
export function useSetMassAnimators(massUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: (memberIds: number[]) => setMassAnimators(massUuid, memberIds),
    onSuccess: (mass) => {
      applyCompositionResponse(queryClient, massUuid, mass);
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.rankings(),
      });
      toast.success('Animation enregistrée.');
    },
    onError: (error) => {
      reloadAfterCompositionError(queryClient, massUuid);
      toast.error(getAnimatorsErrorMessage(error));
    },
  });
}
