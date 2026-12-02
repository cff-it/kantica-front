import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { setMassStatus } from '../api/set-mass-status';
import { massKeys } from '../keys';
import { getStatusChangedMessage } from '../statuses';
import type { MassProgram, SettableMassStatus } from '../types';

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
// lien (« Partager » s'en sert sans requête), après l'annulation d'une lecture
// en cours (retour sur la fenêtre), dont la réponse périmée l'écraserait (revue
// de la PR) ; puis les messes sont rechargées (liste, modification). Notifications posées ici : elles s'affichent même si
// l'écran est quitté pendant la requête.
export function useSetMassStatus(massId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: massKeys.status(massId),
    mutationFn: (status: SettableMassStatus) => setMassStatus(massId, status),
    networkMode: 'always',
    onSuccess: async (share) => {
      await queryClient.cancelQueries({ queryKey: massKeys.program(massId) });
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

      return queryClient.invalidateQueries({ queryKey: massKeys.all });
    },
    onError: (error) => {
      toast.error(getStatusErrorMessage(error));
    },
  });
}
