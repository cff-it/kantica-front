import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { setCommissionMembers } from '../api/set-commission-members';
import { memberKeys, rightsKeys } from '../keys';

export function getCommissionMembersErrorMessage(error: unknown): string {
  if (isNotFoundError(error)) {
    return "Cette commission n'existe plus.";
  }

  if (isForbiddenError(error)) {
    return 'Seul un admin peut choisir les membres des commissions.';
  }

  return (
    getValidationMessage(error, 'member_ids') ??
    "Impossible d'enregistrer les membres. Réessayez."
  );
}

// Membres d'une commission (KAN-114, admin) : la liste complète. Commissions
// et fiches des membres rechargées. Les notifications sont posées ici : elles
// s'affichent même si l'écran est quitté pendant l'envoi.
export function useSetCommissionMembers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, memberIds }: { id: number; memberIds: number[] }) =>
      setCommissionMembers(id, memberIds),
    networkMode: 'always',
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: rightsKeys.commissions() }),
        queryClient.invalidateQueries({ queryKey: memberKeys.all }),
      ]);
      toast.success('Membres de la commission enregistrés.');
    },
    onError: (error) => {
      toast.error(getCommissionMembersErrorMessage(error));

      // Commission supprimée entre-temps : la liste la retire.
      if (isNotFoundError(error)) {
        void queryClient.invalidateQueries({
          queryKey: rightsKeys.commissions(),
        });
      }
    },
  });
}
