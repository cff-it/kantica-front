import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { setCommissionRights } from '../api/set-commission-rights';
import { setRoleRights } from '../api/set-role-rights';
import { rightsKeys } from '../keys';
import { writeHolderRights } from '../rights';
import type { SetRightsVariables } from '../types';

// Clé des envois de droits : `useToggleRight` y relit la dernière liste
// demandée.
export const SET_RIGHTS_KEY = [...rightsKeys.all, 'set'] as const;

function getRightsErrorMessage(error: unknown): string {
  if (isNotFoundError(error)) {
    return "Cette commission n'existe plus.";
  }

  if (isForbiddenError(error)) {
    return 'Seul un admin peut régler les droits.';
  }

  return (
    getValidationMessage(error, 'rights') ??
    "Impossible d'enregistrer les droits. Réessayez."
  );
}

// Droits du Bureau, du Membre ou d'une commission (KAN-114, admin), sur le
// modèle des préférences (KAN-103) : la case change aussitôt (mise à jour
// optimiste du cache), les envois partent l'un après l'autre (`scope`), et
// seul le dernier envoi en cours relit les droits du serveur, après un succès
// comme après un échec : un envoi plus ancien ne remet pas une case périmée.
// Une seule notification d'échec à la fois (`id`), posée ici : elle s'affiche
// même si l'écran est quitté.
export function useSetRights() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: SET_RIGHTS_KEY,
    // La réponse n'est pas lue : le dernier envoi relit les droits du serveur.
    mutationFn: async ({ holder, rights }: SetRightsVariables) => {
      if (holder.kind === 'role') {
        await setRoleRights(holder.role, rights);
      } else {
        await setCommissionRights(holder.id, rights);
      }
    },
    networkMode: 'always',
    scope: { id: 'rights' },
    onMutate: async ({ holder, rights }) => {
      await queryClient.cancelQueries({ queryKey: rightsKeys.all });
      writeHolderRights(queryClient, holder, rights);
    },
    onError: (error) => {
      toast.error(getRightsErrorMessage(error), { id: 'rights-error' });
    },
    // L'envoi qui se termine compte encore parmi les envois en cours.
    onSettled: async () => {
      if (queryClient.isMutating({ mutationKey: SET_RIGHTS_KEY }) > 1) {
        return;
      }

      await queryClient.invalidateQueries({ queryKey: rightsKeys.all });
    },
  });
}
