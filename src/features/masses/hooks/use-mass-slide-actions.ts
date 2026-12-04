import {
  useIsMutating,
  useMutation,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { applyMassSlideAction, resetMassSlides } from '../api/mass-slides';
import { massKeys } from '../keys';
import type { MassSlide, MassSlideAction, MassSlideStatus } from '../types';

type SlideActionInput = {
  slideUuid: string;
  action: MassSlideAction;
  // Statut affiché au moment du choix : « Garder » dit ce qu'il a gardé.
  status: MassSlideStatus | null;
};

const SUCCESS_MESSAGES: Record<MassSlideAction, string> = {
  refresh: 'Diapositive mise à jour.',
  keep: 'Retouches gardées.',
  delete: 'Diapositive supprimée.',
};

const FAILURE_MESSAGES: Record<MassSlideAction | 'reset', string> = {
  refresh: 'Impossible de mettre à jour la diapositive. Réessayez.',
  keep: 'Impossible de garder la diapositive. Réessayez.',
  delete: 'Impossible de supprimer la diapositive. Réessayez.',
  reset: 'Impossible de réinitialiser les diapositives. Réessayez.',
};

function getSuccessMessage({ action, status }: SlideActionInput): string {
  return action === 'keep' && status === 'removed'
    ? 'Diapositive gardée.'
    : SUCCESS_MESSAGES[action];
}

// Raison d'un refus : celle du back pour une 422 (diapositive ajoutée ou retirée
// de la messe, qui n'a rien à mettre à jour), sinon selon le statut.
function getFailureMessage(
  error: unknown,
  action: MassSlideAction | 'reset',
): string {
  const validation = getValidationMessage(error, 'slide');

  if (validation) {
    return validation;
  }

  if (isNotFoundError(error)) {
    return action === 'reset'
      ? "Cette messe n'existe plus."
      : "Cette diapositive n'existe plus : la liste a été rechargée.";
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de modifier cette messe.";
  }

  return FAILURE_MESSAGES[action];
}

// Chaque réponse est la liste à jour : elle remplace celle du cache, après
// l'annulation d'une lecture en cours, dont la réponse périmée l'écraserait.
async function applySlides(
  queryClient: QueryClient,
  massUuid: string,
  slides: MassSlide[],
) {
  await queryClient.cancelQueries({ queryKey: massKeys.slides(massUuid) });
  queryClient.setQueryData(massKeys.slides(massUuid), slides);
}

// « Mettre à jour », « Garder mes retouches », « Garder » ou « Supprimer » une
// diapositive (KAN-124). Notifications posées ici : elles s'affichent même si
// l'écran est quitté pendant la requête. Un refus recharge la liste : la
// diapositive a changé ou disparu entre-temps.
export function useMassSlideAction(massUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: massKeys.slideActions(massUuid),
    mutationFn: ({ slideUuid, action }: SlideActionInput) =>
      applyMassSlideAction(massUuid, slideUuid, action),
    networkMode: 'always',
    onSuccess: async (slides, input) => {
      await applySlides(queryClient, massUuid, slides);
      toast.success(getSuccessMessage(input));
    },
    onError: (error, { action }) => {
      toast.error(getFailureMessage(error, action));
      void queryClient.invalidateQueries({
        queryKey: massKeys.slides(massUuid),
      });
    },
  });
}

// « Réinitialiser les diapositives » (KAN-124), après confirmation.
export function useResetMassSlides(massUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: massKeys.slideActions(massUuid),
    mutationFn: () => resetMassSlides(massUuid),
    networkMode: 'always',
    onSuccess: async (slides) => {
      await applySlides(queryClient, massUuid, slides);
      toast.success('Diapositives réinitialisées.');
    },
    onError: (error) => {
      toast.error(getFailureMessage(error, 'reset'));
    },
  });
}

// Une action sur les diapositives est-elle en route ? Les boutons attendent sa
// réponse : chacune répond par toute la liste.
export function useIsSlideActionPending(massUuid: string): boolean {
  return useIsMutating({ mutationKey: massKeys.slideActions(massUuid) }) > 0;
}
