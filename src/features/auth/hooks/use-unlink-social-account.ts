import { useMutation, useQueryClient } from '@tanstack/react-query';

import { unlinkSocialAccount } from '../api/unlink-social-account';
import { socialAccountKeys } from '../keys';
import { getSocialErrorCode } from '../social';

// Délie un compte Google ou Facebook du compte connecté (KAN-2). La réponse
// est la liste à jour. Après un échec, la liste est relue : un refus vient
// d'un état que l'écran ne montrait plus (compte déjà délié, dernier moyen de
// connexion).
export function useUnlinkSocialAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unlinkSocialAccount,
    networkMode: 'always',
    onSuccess: (accounts) => {
      queryClient.setQueryData(socialAccountKeys.list(), accounts);
    },
    onError: (error) => {
      const reload = queryClient.invalidateQueries({
        queryKey: socialAccountKeys.list(),
      });

      // Refus expliqué par le back : la mutation ne se termine qu'une fois la
      // liste relue, pour que la fenêtre se ferme sur des lignes à jour (le
      // focus revient à un bouton qui existe encore). Une autre erreur
      // (réseau) n'attend pas la relecture : son message s'affiche tout de
      // suite, et la fenêtre reste ouverte.
      return getSocialErrorCode(error) ? reload : undefined;
    },
  });
}
