import {
  getSocialFailureMessage,
  parseSocialProvider,
  SOCIAL_PROVIDER_LABELS,
} from './social';
import type { SocialIntent, SocialProvider, SocialRedirect } from './types';

// Demande en cours chez Google ou Facebook (KAN-2). La page se décharge en
// partant chez le fournisseur : le `state` de la demande est gardé dans le
// navigateur, et l'écran de retour le compare à celui qui revient. Sans ce
// contrôle, un lien forgé (`/auth/google/callback?code=…&state=…`, avec le
// code et le `state` de quelqu'un d'autre) ferait entrer la personne dans un
// compte qui n'est pas le sien : l'API, sans session, ne sait pas quel
// navigateur a fait la demande.

// `localStorage` plutôt que `sessionStorage` : sur un téléphone, le retour de
// l'application du fournisseur peut s'ouvrir dans un autre onglet.
const STORAGE_KEY = 'kantica-social-request';

// Durée de vie du `state` côté back (`SocialStateStore`) : au-delà, le retour
// serait refusé de toute façon.
const LIFETIME_MS = 10 * 60_000;

// Hôte de la page d'autorisation de chaque fournisseur : le navigateur n'est
// envoyé nulle part ailleurs, même si la réponse de l'API le demandait.
const PROVIDER_HOSTS: Record<SocialProvider, string> = {
  google: 'accounts.google.com',
  facebook: 'www.facebook.com',
};

const RETURN_PATH_MAX_LENGTH = 2000;

type PendingSocialRequest = {
  state: string;
  provider: SocialProvider;
  intent: SocialIntent;
  // Heure (en millisecondes) après laquelle la demande ne vaut plus.
  expiresAt: number;
  // Écran demandé avant la connexion, où revenir ensuite.
  returnTo: string | null;
};

// Chemin de l'application où revenir après la connexion, ou `null`. Il est
// relu depuis le stockage du navigateur, puis donné au routeur : seul un
// chemin de ce site passe. `//hôte` et `/\hôte` désignent un autre site, et
// le navigateur retire tabulations et retours à la ligne avant de lire une
// adresse (`/<tab>/hôte` deviendrait `//hôte`) ; le routeur, devant une
// adresse d'un autre site, y enverrait la page.
export function toSafeReturnPath(value: unknown): string | null {
  if (
    typeof value !== 'string' ||
    value.length > RETURN_PATH_MAX_LENGTH ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return null;
  }

  for (const character of value) {
    const code = character.codePointAt(0) ?? 0;

    // Espaces et caractères de contrôle : une adresse du routeur n'en a pas
    // (ils y sont encodés).
    if (code <= 0x20 || code === 0x7f) {
      return null;
    }
  }

  return value;
}

// Écran demandé avant la connexion : `RequireAuth` le pose dans l'état de la
// navigation (`state.from`, la `Location` refusée) en renvoyant à `/login`.
export function readReturnPath(navigationState: unknown): string | null {
  if (
    typeof navigationState !== 'object' ||
    navigationState === null ||
    !('from' in navigationState)
  ) {
    return null;
  }

  const from: unknown = navigationState.from;

  if (typeof from !== 'object' || from === null) {
    return null;
  }

  const { pathname, search, hash } = from as Record<string, unknown>;

  if (typeof pathname !== 'string') {
    return null;
  }

  return toSafeReturnPath(
    `${pathname}${typeof search === 'string' ? search : ''}${typeof hash === 'string' ? hash : ''}`,
  );
}

// Demande gardée dans le navigateur, lue sans lui faire confiance : `null` si
// elle est absente ou n'a pas la forme attendue. La lecture ne retire rien.
function readPendingSocialRequest(): PendingSocialRequest | null {
  let value: unknown;

  try {
    value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }

  if (typeof value !== 'object' || value === null) {
    return null;
  }

  const stored = value as Record<string, unknown>;
  const { state, intent, expiresAt } = stored;
  const provider = parseSocialProvider(stored.provider);

  if (
    typeof state !== 'string' ||
    state === '' ||
    !provider ||
    (intent !== 'login' && intent !== 'link') ||
    typeof expiresAt !== 'number' ||
    !Number.isFinite(expiresAt)
  ) {
    return null;
  }

  return {
    state,
    provider,
    intent,
    expiresAt,
    returnTo: toSafeReturnPath(stored.returnTo),
  };
}

// Garde la demande ; `false` si le navigateur refuse de l'écrire (stockage
// bloqué ou plein).
function savePendingSocialRequest(request: PendingSocialRequest): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(request));

    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

// Oublie la demande : elle a servi, ou elle a expiré.
export function clearPendingSocialRequest(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Rien à effacer si le stockage est indisponible.
  }
}

// La page d'autorisation du fournisseur, en HTTPS, et rien d'autre.
function isProviderUrl(url: string, provider: SocialProvider): boolean {
  try {
    const parsed = new URL(url);

    return (
      parsed.protocol === 'https:' && parsed.host === PROVIDER_HOSTS[provider]
    );
  } catch {
    return false;
  }
}

type SocialRequestErrorReason = 'storage-unavailable' | 'untrusted-url';

// Départ chez le fournisseur abandonné avant de quitter la page.
export class SocialRequestError extends Error {
  readonly reason: SocialRequestErrorReason;

  constructor(reason: SocialRequestErrorReason) {
    super(`Départ chez le fournisseur abandonné : ${reason}.`);
    this.name = 'SocialRequestError';
    this.reason = reason;
  }
}

// Garde la demande, puis envoie le navigateur chez le fournisseur. La page
// n'est quittée que si le retour pourra être contrôlé (demande écrite) et si
// l'adresse est bien celle du fournisseur ; sinon `SocialRequestError`.
export function leaveForProvider(
  redirect: SocialRedirect,
  request: {
    provider: SocialProvider;
    intent: SocialIntent;
    returnTo: string | null;
  },
): void {
  if (!isProviderUrl(redirect.url, request.provider)) {
    throw new SocialRequestError('untrusted-url');
  }

  const saved = savePendingSocialRequest({
    state: redirect.state,
    provider: request.provider,
    intent: request.intent,
    expiresAt: Date.now() + LIFETIME_MS,
    returnTo: toSafeReturnPath(request.returnTo),
  });

  if (!saved) {
    throw new SocialRequestError('storage-unavailable');
  }

  window.location.assign(redirect.url);
}

// Message d'un départ qui n'a pas eu lieu.
export function getSocialStartErrorMessage(
  error: unknown,
  provider: SocialProvider,
): string {
  const label = SOCIAL_PROVIDER_LABELS[provider];

  if (error instanceof SocialRequestError) {
    return error.reason === 'storage-unavailable'
      ? `Votre navigateur bloque le stockage local (navigation privée ?) : la connexion avec ${label} ne peut pas se faire ici.`
      : `La connexion avec ${label} n'a pas pu démarrer. Réessayez dans un instant.`;
  }

  return getSocialFailureMessage(
    error,
    `Impossible de joindre ${label}. Réessayez dans un instant.`,
  );
}

// Ce que l'écran de retour fait de l'adresse où le fournisseur a renvoyé le
// navigateur.
export type SocialReturn =
  // Le retour répond à la demande gardée : le code part au back.
  | {
      kind: 'ready';
      provider: SocialProvider;
      intent: SocialIntent;
      code: string;
      state: string;
      returnTo: string | null;
    }
  // Le fournisseur revient avec une erreur : la personne a refusé (`denied`),
  // ou la demande n'a pas abouti chez lui.
  | {
      kind: 'cancelled';
      provider: SocialProvider | null;
      intent: SocialIntent | null;
      denied: boolean;
    }
  // Retour sans code, ou qui ne répond à aucune demande de ce navigateur
  // (expirée, déjà servie, faite ailleurs, lien forgé) : rien n'est envoyé.
  | {
      kind: 'invalid';
      provider: SocialProvider | null;
      intent: SocialIntent | null;
    };

export type SocialReturnReading = {
  result: SocialReturn;
  // La demande gardée a servi ou a expiré : l'écran l'efface. Un retour qui
  // ne lui répond pas ne l'efface pas (un lien forgé n'annule pas une
  // connexion en cours dans un autre onglet).
  clearStored: boolean;
};

// Lit le retour du fournisseur (`/auth/{provider}/callback?code=…&state=…`,
// ou `?error=…`) contre la demande gardée. Lecture seule : React peut
// l'appeler deux fois.
export function readSocialReturn(
  providerParam: string | undefined,
  searchParams: URLSearchParams,
): SocialReturnReading {
  const provider = parseSocialProvider(providerParam);
  const pending = readPendingSocialRequest();
  const expired = pending !== null && pending.expiresAt <= Date.now();
  const state = searchParams.get('state') ?? '';
  const code = searchParams.get('code') ?? '';
  // L'intention de la demande gardée n'est qu'une indication tant que le
  // `state` ne correspond pas : elle choisit le bouton de retour d'un message.
  const intent =
    pending !== null && pending.provider === provider ? pending.intent : null;
  const answersPending =
    pending !== null &&
    !expired &&
    pending.provider === provider &&
    state !== '' &&
    state === pending.state;
  const clearStored = expired || answersPending;

  if (searchParams.has('error')) {
    return {
      result: {
        kind: 'cancelled',
        provider,
        intent,
        denied: searchParams.get('error') === 'access_denied',
      },
      clearStored,
    };
  }

  if (!provider || !pending || !answersPending || code === '') {
    return { result: { kind: 'invalid', provider, intent }, clearStored };
  }

  return {
    result: {
      kind: 'ready',
      provider,
      intent: pending.intent,
      code,
      state,
      returnTo: pending.returnTo,
    },
    clearStored,
  };
}
