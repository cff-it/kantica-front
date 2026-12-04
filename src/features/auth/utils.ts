import { isAxiosError } from 'axios';

import { hasAnyRole } from '@/lib/roles';
import type { MemberProfile, User } from '@/types';

// Compte actif : il entre dans l'application (`RequireAuth`). Un visiteur
// (`null`) ou un compte en attente n'y entre pas ; la lecture d'une messe
// (KAN-105) leur montre le programme public. Une seule règle pour la mise en
// page (`ReadingLayout`) et le contenu des pages (`useIsMember` de `masses`),
// qui doivent toujours être d'accord (revue de la PR).
export function isActiveUser(user: User | null | undefined): boolean {
  return user?.status === 'active';
}

// POST /auth/login répond 401 (AuthenticationException) aussi bien pour un
// email inconnu que pour un mauvais mot de passe : le front n'a pas à les
// distinguer, et ne doit pas le faire (on ne révèle pas quels comptes existent).
export function isInvalidCredentialsError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 401;
}

// 429 : limite d'appels du back atteinte (mot de passe oublié, KAN-85 : 5
// demandes de lien et 10 essais de nouveau mot de passe par minute). Un nouvel
// essai tout de suite échouerait de même : l'écran dit d'attendre.
export function isTooManyRequestsError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 429;
}

// Adresse posée dans l'état de la navigation (`location.state.mail`) entre la
// connexion et le mot de passe oublié (KAN-85), pour ne pas la ressaisir.
// Jamais dans l'adresse de la page : elle finirait dans l'historique.
export function readStateMail(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('mail' in state)) {
    return '';
  }

  return typeof state.mail === 'string' ? state.mail : '';
}

// Reprend `UserPolicy::updateOwnVoice` (kantica-back) : le pupitre de sa
// propre fiche est libre tant que le compte est en attente (ou sans fiche),
// puis réservé aux admins ; le bureau passe par la fiche du membre. Pure
// ergonomie : le back refuse (422) tout changement non autorisé.
export function canUpdateOwnVoice(user: User): boolean {
  return (
    user.status !== 'active' ||
    !user.profile?.completed ||
    hasAnyRole(user, ['admin'])
  );
}

// `first_name` joint tous les prénoms (« Hanta Rasoa ») : le premier sert à
// s'adresser à la personne.
export function getGivenName(profile: MemberProfile): string {
  return profile.first_name?.trim().split(/\s+/)[0] ?? '';
}
