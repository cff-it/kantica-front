import { Navigate, Outlet, useLocation, type Location } from 'react-router';

import { Button } from '@/components/ui/button';

import { useCurrentUser } from '@/features/auth';
import { getPendingPath, paths } from '@/lib/paths';
import { hasAnyRight } from '@/lib/rights';
import { hasAnyRole } from '@/lib/roles';
import type { Right, Role } from '@/types';

// Compte connecté qui n'a pas pu être lu (`GET /api/me` en échec : réseau,
// erreur du serveur ; un 401 donne `null`, sans erreur), plein écran, avec
// « Réessayer » (`ReadingLayout`, KAN-105).
export function FullScreenError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center"
    >
      <p className="text-destructive">Impossible de charger votre compte.</p>
      <Button
        variant="outline"
        className="h-12 rounded-xl px-5 text-base font-semibold"
        onClick={onRetry}
      >
        Réessayer
      </Button>
    </div>
  );
}

// Chargement de l'utilisateur courant, plein écran : guards et `ReadingLayout`.
export function FullScreenLoader() {
  return (
    <div
      role="status"
      className="flex min-h-dvh items-center justify-center text-muted-foreground"
    >
      Chargement…
    </div>
  );
}

// Réservé aux comptes actifs. Un compte « en attente » est renvoyé vers son
// parcours (étape 2 de l'inscription ou écran d'attente), un visiteur vers
// la page de connexion.
export function RequireAuth() {
  const { data: user, isPending } = useCurrentUser();
  const location = useLocation();

  if (isPending) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to={paths.login} replace state={{ from: location }} />;
  }

  if (user.status === 'pending') {
    return <Navigate to={getPendingPath(user)} replace />;
  }

  return <Outlet />;
}

// Réservé aux comptes « en attente » : étape 2 de l'inscription et écran
// d'attente. Un compte actif retourne à l'accueil. Avec `requireProfile`, un
// compte dont la fiche n'est pas encore enregistrée est renvoyé à l'étape 2.
export function RequirePending({
  requireProfile = false,
}: {
  requireProfile?: boolean;
}) {
  const { data: user, isPending } = useCurrentUser();

  if (isPending) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to={paths.login} replace />;
  }

  if (user.status !== 'pending') {
    return <Navigate to="/" replace />;
  }

  if (requireProfile && !user.profile?.completed) {
    return <Navigate to={paths.registerProfile} replace />;
  }

  return <Outlet />;
}

// Réservé aux visiteurs : un utilisateur connecté retourne là où il allait ;
// un compte « en attente » est toujours renvoyé vers son parcours, qu'il
// vienne de se connecter ou de créer son compte.
export function RequireGuest() {
  const { data: user, isPending } = useCurrentUser();
  const location = useLocation();

  if (isPending) {
    return <FullScreenLoader />;
  }

  if (user) {
    if (user.status === 'pending') {
      return <Navigate to={getPendingPath(user)} replace />;
    }

    const from = (location.state as { from?: Location } | null)?.from;

    return <Navigate to={from ?? '/'} replace />;
  }

  return <Outlet />;
}

// Guard par rôle : écrans de l'admin seul (« Gestion des rôles »,
// « Commissions et droits »). Pure ergonomie : la vraie barrière reste les
// Policies Laravel côté back. Un rôle insuffisant renvoie à l'accueil (`/`).
export function RequireRole({ roles }: { roles: Role[] }) {
  const { data: user } = useCurrentUser();

  if (!hasAnyRole(user, roles)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

// Guard par droit (KAN-114) : l'écran s'ouvre avec l'un des droits donnés
// (`rights` de `GET /api/me`). Pure ergonomie, comme `RequireRole` ; sans le
// droit, retour à l'accueil (`/`).
export function RequireRight({ rights }: { rights: Right[] }) {
  const { data: user } = useCurrentUser();

  if (!hasAnyRight(user, rights)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
