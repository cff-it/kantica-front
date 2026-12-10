import { useMutation, useQueryClient } from '@tanstack/react-query';

import { completeSocialLogin } from '../api/complete-social-login';
import { openSession } from '../session';

// Retour du fournisseur après une connexion (KAN-2). Identité déjà liée à un
// compte : sa session s'ouvre, et la mutation ne se termine qu'une fois le
// compte chargé (les guards de l'écran suivant le lisent). Sinon, la réponse
// porte la confirmation à demander.
export function useCompleteSocialLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeSocialLogin,
    networkMode: 'always',
    onSuccess: async (result) => {
      if (result.status === 'authenticated') {
        await openSession(queryClient, result.token);
      }
    },
  });
}
