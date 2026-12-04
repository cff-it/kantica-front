import { useMutation, useQueryClient } from '@tanstack/react-query';

import { clearAuthToken, getAuthToken } from '@/lib/auth-token';

import { logout } from '../api/logout';
import { resetPassword } from '../api/reset-password';
import { authKeys } from '../keys';

// Nouveau mot de passe (KAN-85). Le back ferme toutes les sessions du compte ;
// la personne se connecte ensuite avec son nouveau mot de passe. Une session
// ouverte sur cet appareil est fermée aussi, même celle d'un autre compte
// (lien ouvert là où quelqu'un est connecté) : elle est d'abord close côté back
// (`POST /auth/logout`, sans effet si le jeton vient d'être retiré), puis
// oubliée comme par `useLogout`.
export function useResetPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetPassword,
    networkMode: 'always',
    onSuccess: async () => {
      if (getAuthToken()) {
        await logout().catch(() => undefined);
      }

      clearAuthToken();
      queryClient.setQueryData(authKeys.me(), null);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== authKeys.all[0],
      });
    },
  });
}
