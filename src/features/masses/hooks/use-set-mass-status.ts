import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { setMassStatus } from '../api/set-mass-status';
import { massKeys } from '../keys';
import { getStatusChangedMessage } from '../statuses';
import type {
  MassComposition,
  MassProgram,
  SettableMassStatus,
} from '../types';

function getStatusErrorMessage(error: unknown): string {
  if (isNotFoundError(error)) {
    return "Cette messe n'existe plus.";
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de modifier ce programme.";
  }

  return 'Impossible de changer le statut du programme. Réessayez.';
}

// Statut du programme (KAN-110) : « Marquer comme prêt » ou « Repasser en
// brouillon ». Le programme en cache reçoit aussitôt le statut et le jeton du
// lien (« Partager » s'en sert sans requête), et la composition le statut (son
// badge change avec la notification), après l'annulation des lectures en cours
// (retour sur la fenêtre), dont la réponse périmée les écraserait (revue de la
// PR). Les messes sont ensuite rechargées en arrière-plan (liste, modification)
// sans que la mutation l'attende : le changement est fait, un échec de ce
// rechargement ne doit pas afficher « Impossible de changer le statut » (revue
// de la PR). Notifications posées ici : elles s'affichent même si l'écran est
// quitté pendant la requête.
export function useSetMassStatus(massId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: massKeys.status(massId),
    mutationFn: (status: SettableMassStatus) => setMassStatus(massId, status),
    networkMode: 'always',
    onSuccess: async (share) => {
      await queryClient.cancelQueries({ queryKey: massKeys.program(massId) });
      await queryClient.cancelQueries({ queryKey: massKeys.detail(massId) });
      queryClient.setQueryData<MassComposition>(
        massKeys.detail(massId),
        (current) => current && { ...current, status: share.status },
      );
      queryClient.setQueryData<MassProgram>(
        massKeys.program(massId),
        (current) =>
          current && {
            ...current,
            status: share.status,
            share_token: share.share_token,
          },
      );
      toast.success(getStatusChangedMessage(share.status));
      void queryClient.invalidateQueries({ queryKey: massKeys.all });
    },
    onError: (error) => {
      toast.error(getStatusErrorMessage(error));
    },
  });
}
