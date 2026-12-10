import { isAxiosError } from 'axios';

import { isTooManyRequestsError } from '@/lib/api-errors';

import type { SocialProvider } from './types';

// Connexion par Google et par Facebook (KAN-2) : noms des fournisseurs et
// lecture des refus du back.

// Nom de chaque fournisseur, tel qu'il s'écrit dans les boutons et les textes.
export const SOCIAL_PROVIDER_LABELS: Record<SocialProvider, string> = {
  google: 'Google',
  facebook: 'Facebook',
};

// Fournisseur lu dans une adresse, une réponse ou le stockage du navigateur :
// `null` pour tout autre nom (et toute autre casse, comme les routes du back).
export function parseSocialProvider(value: unknown): SocialProvider | null {
  return value === 'google' || value === 'facebook' ? value : null;
}

// « Google ou Facebook » : les fournisseurs d'une liste, dans son ordre.
export function getSocialProvidersLabel(providers: SocialProvider[]): string {
  return providers
    .map((provider) => SOCIAL_PROVIDER_LABELS[provider])
    .join(' ou ');
}

// 401 : la session a expiré (liaison d'un compte). L'intercepteur de
// `api-client` renvoie déjà à la connexion : l'écran n'ajoute pas de message
// d'échec.
export function isUnauthenticatedError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 401;
}

type SocialRefusal = {
  code: string;
  message: string;
};

// Refus du back propre à la connexion par un fournisseur
// (`SocialAuthException` : corps `{message, code}`, code en `SOCIAL_…`). Lu
// sans faire confiance au corps : toute autre erreur (réseau, 5xx d'un proxy,
// validation de Laravel) donne `null`.
function readSocialRefusal(error: unknown): SocialRefusal | null {
  if (!isAxiosError(error)) {
    return null;
  }

  const data: unknown = error.response?.data;

  if (typeof data !== 'object' || data === null) {
    return null;
  }

  const { code, message } = data as Record<string, unknown>;

  if (
    typeof code !== 'string' ||
    !code.startsWith('SOCIAL_') ||
    typeof message !== 'string' ||
    message === ''
  ) {
    return null;
  }

  return { code, message };
}

// Code du refus (`SOCIAL_TICKET_INVALID`, `SOCIAL_PASSWORD_REQUIRED`…), `null`
// pour une autre erreur.
export function getSocialErrorCode(error: unknown): string | null {
  return readSocialRefusal(error)?.code ?? null;
}

// Message du refus : en français, il nomme le fournisseur et s'affiche tel
// quel. `null` pour une autre erreur, dont le message ne se montre pas.
export function getSocialErrorMessage(error: unknown): string | null {
  return readSocialRefusal(error)?.message ?? null;
}

const TOO_MANY_ATTEMPTS_MESSAGE =
  "Trop d'essais en peu de temps : réessayez dans une minute.";

// Message d'un échec à montrer : celui du back pour un refus qu'il explique,
// l'attente pour une limite d'appels atteinte (429), sinon `fallback`.
export function getSocialFailureMessage(
  error: unknown,
  fallback: string,
): string {
  const message = getSocialErrorMessage(error);

  if (message) {
    return message;
  }

  return isTooManyRequestsError(error) ? TOO_MANY_ATTEMPTS_MESSAGE : fallback;
}
