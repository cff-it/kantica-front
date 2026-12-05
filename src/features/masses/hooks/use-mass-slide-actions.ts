import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { use } from 'react';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { applyMassSlideAction, resetMassSlides } from '../api/mass-slides';
import { massKeys } from '../keys';
import type { MassSlideAction, MassSlideStatus } from '../types';
import { applySlides, getSlidesScope } from './slides-mutation';
import { SlideEditorContext } from './use-slide-editor';

// « Supprimer » passe par l'éditeur (KAN-126) : la suppression s'annule.
type SlideChoice = Exclude<MassSlideAction, 'delete'>;

type SlideActionInput = {
  slideUuid: string;
  action: SlideChoice;
  // Statut affiché au moment du choix : « Garder » dit ce qu'il a gardé.
  status: MassSlideStatus | null;
};

const SUCCESS_MESSAGES: Record<SlideChoice, string> = {
  refresh: 'Diapositive mise à jour.',
  keep: 'Retouches gardées.',
};

const FAILURE_MESSAGES: Record<SlideChoice | 'reset', string> = {
  refresh: 'Impossible de mettre à jour la diapositive. Réessayez.',
  keep: 'Impossible de garder la diapositive. Réessayez.',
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
  action: SlideChoice | 'reset',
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

// « Mettre à jour », « Garder mes retouches » ou « Garder » une diapositive
// (KAN-124). Notifications posées ici : elles s'affichent même si l'écran est
// quitté pendant la requête. Un refus recharge la liste : la diapositive a
// changé ou disparu entre-temps. KAN-125 : l'action part après
// l'enregistrement en route (même file) ; « Mettre à jour » oublie tout de
// suite les retouches pas encore enregistrées de la diapositive et ses
// retouches dans l'historique (« Garder » ne change pas son contenu).
// « Supprimer » passe par l'éditeur depuis KAN-126 (`SlideEditorStore.remove`).
export function useMassSlideAction(massUuid: string) {
  const queryClient = useQueryClient();
  const editor = use(SlideEditorContext);

  return useMutation({
    mutationKey: massKeys.slideActions(massUuid),
    scope: getSlidesScope(massUuid),
    mutationFn: ({ slideUuid, action }: SlideActionInput) =>
      applyMassSlideAction(massUuid, slideUuid, action),
    networkMode: 'always',
    onMutate: ({ slideUuid, action }) => {
      if (action !== 'keep') {
        editor?.discard(slideUuid);
      }
    },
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

// « Réinitialiser les diapositives » (KAN-124), après confirmation. KAN-125 :
// les retouches pas encore enregistrées et tout l'historique sont oubliés.
export function useResetMassSlides(massUuid: string) {
  const queryClient = useQueryClient();
  const editor = use(SlideEditorContext);

  return useMutation({
    mutationKey: massKeys.slideActions(massUuid),
    scope: getSlidesScope(massUuid),
    mutationFn: () => resetMassSlides(massUuid),
    networkMode: 'always',
    onMutate: () => {
      editor?.clear();
    },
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
