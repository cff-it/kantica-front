import { useMutation, useQueryClient } from '@tanstack/react-query';

import { linkSocialAccount } from '../api/link-social-account';
import { openSession } from '../session';

// Lie le compte Google ou Facebook reconnu à un compte Kantica existant
// (KAN-2), puis ouvre la session de ce compte.
export function useLinkSocialAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: linkSocialAccount,
    networkMode: 'always',
    onSuccess: ({ token }) => openSession(queryClient, token),
  });
}
