import { isActiveUser, useCurrentUser } from '@/features/auth';

import { FullScreenError, FullScreenLoader } from '../guards';
import { AppLayout } from './app-layout';
import { PublicLayout } from './public-layout';

// Pages d'une messe lues avec ou sans connexion (KAN-105) : programme en
// lecture et paroles de ses chants. Un compte actif les lit dans l'application
// (barre d'onglets ou barre latérale) ; un visiteur ou un compte en attente,
// dans la mise en page publique (KAN-11). Aucun guard : la page choisit ce
// qu'elle montre selon la même règle (`isActiveUser`, lue par `useIsMember` de
// `features/masses`). Un compte connecté qu'on n'a pas pu lire (`GET /api/me`
// en échec) n'est traité ni en visiteur, qui lirait d'un brouillon qu'il n'est
// « pas encore publié », ni en membre : erreur et « Réessayer » (revue de la
// PR).
export function ReadingLayout() {
  const { data: user, isPending, isError, refetch } = useCurrentUser();

  if (isPending) {
    return <FullScreenLoader />;
  }

  if (isError && user === undefined) {
    return <FullScreenError onRetry={() => void refetch()} />;
  }

  return isActiveUser(user) ? <AppLayout /> : <PublicLayout />;
}
