import type { QueryClient } from '@tanstack/react-query';

import { getAuthToken, setAuthToken } from '@/lib/auth-token';

import { getCurrentUser } from './api/get-current-user';
import { logout } from './api/logout';
import { authKeys } from './keys';

// Ouvre la session d'un compte entré par Google ou Facebook (KAN-2), avec le
// jeton que le back vient de rendre. L'écran de retour du fournisseur n'est
// sous aucun guard : une session peut déjà être ouverte sur l'appareil, même
// celle d'un autre compte. Elle est d'abord close côté back (un jeton
// n'expire pas de lui-même), puis les données de ce compte quittent le cache.
// Si cette fermeture échoue (réseau, 5xx), la session s'ouvre quand même,
// comme `useLogout` oublie le jeton sans attendre le back : l'ancien jeton
// quitte le navigateur (remplacé ici, autres onglets rechargés), plus rien ne
// le porte. Il reste valable côté back jusqu'au prochain nouveau mot de passe
// ou à la prochaine déliaison de ce compte : limite acceptée.
// `me` est lu avec le nouveau jeton avant la fin : le guard de l'écran suivant
// y trouve le compte, sans écran de chargement. `fetchQuery`, et non
// `invalidateQueries` : l'écran de retour s'ouvre par un chargement de page et
// aucun de ses composants ne lit `me`, or une invalidation ne recharge qu'une
// requête qui existe déjà. Un échec de cette lecture n'arrête rien : le guard
// la refait.
export async function openSession(
  queryClient: QueryClient,
  token: string,
): Promise<void> {
  if (getAuthToken()) {
    await logout().catch(() => undefined);
  }

  setAuthToken(token);
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== authKeys.all[0],
  });

  // Une lecture de `me` encore en cours porterait l'ancien jeton, et
  // `fetchQuery` la reprendrait telle quelle : elle est abandonnée.
  await queryClient.cancelQueries({ queryKey: authKeys.me() });
  await queryClient
    .fetchQuery({
      queryKey: authKeys.me(),
      queryFn: getCurrentUser,
      staleTime: 0,
      retry: false,
    })
    .catch(() => undefined);
}
