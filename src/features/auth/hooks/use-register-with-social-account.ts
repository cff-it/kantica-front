import { useMutation, useQueryClient } from '@tanstack/react-query';

import { registerWithSocialAccount } from '../api/register-with-social-account';
import { openSession } from '../session';

// Crée le compte de l'identité reconnue par Google ou Facebook (KAN-2), puis
// ouvre sa session : compte en attente, comme après une inscription.
export function useRegisterWithSocialAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerWithSocialAccount,
    networkMode: 'always',
    onSuccess: ({ token }) => openSession(queryClient, token),
  });
}
