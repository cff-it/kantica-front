import type { ComponentType } from 'react';

import { LazyRouteError, LazyRouteReload } from './lazy-route-error';

// Écrans chargés à part (découpage du JavaScript, KAN-124 : `lazy` d'une route).
// Après une mise en ligne, les fichiers de l'ancienne version disparaissent
// (`/assets/` répond 404) : un onglet ouvert avant ne trouve plus l'écran. La
// page est alors rechargée une fois, à l'adresse de l'écran demandé, sur la
// nouvelle version. Si le chargement échoue encore, ou hors ligne (recharger
// afficherait la page d'erreur du navigateur), l'écran le dit à la place de
// l'erreur anglaise du routeur.
const RELOAD_KEY = 'kantica-lazy-reload';
const RELOAD_WINDOW_MS = 10_000;

// Un seul rechargement en 10 s : un fichier vraiment absent ne fait pas
// recharger la page en boucle. Sans stockage, pas de garde : pas de
// rechargement.
function claimReload(): boolean {
  if (!navigator.onLine) {
    return false;
  }

  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY));

    if (Date.now() - last < RELOAD_WINDOW_MS) {
      return false;
    }

    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

// Le rechargement attend l'affichage de la route (`LazyRouteReload`) : pendant
// `lazy`, l'adresse est encore celle de l'écran d'avant.
export function lazyRoute(load: () => Promise<ComponentType>) {
  return async (): Promise<{ Component: ComponentType }> => {
    try {
      return { Component: await load() };
    } catch {
      return { Component: claimReload() ? LazyRouteReload : LazyRouteError };
    }
  };
}
