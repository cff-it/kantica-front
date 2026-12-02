import { useCurrentUser } from '@/features/auth';

import { FullScreenLoader } from '../guards';
import { AppLayout } from './app-layout';
import { PublicLayout } from './public-layout';

// Pages d'une messe lues avec ou sans connexion (KAN-105) : programme en
// lecture et paroles de ses chants. Un compte actif les lit dans l'application
// (barre d'onglets ou barre latérale) ; un visiteur ou un compte en attente,
// dans la mise en page publique (KAN-11). Aucun guard : la page choisit ce
// qu'elle montre selon la même règle (`useIsMember` de `features/masses`).
export function ReadingLayout() {
  const { data: user, isPending } = useCurrentUser();

  if (isPending) {
    return <FullScreenLoader />;
  }

  return user?.status === 'active' ? <AppLayout /> : <PublicLayout />;
}
