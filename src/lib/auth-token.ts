const STORAGE_KEY = 'kantica-token';

// Copie en mémoire : si le stockage du navigateur est indisponible (navigation
// privée, quota), la session reste utilisable jusqu'au rechargement.
let memoryToken: string | null = null;

// Jeton rangé dans le navigateur ; `undefined` quand le stockage est illisible.
function readStoredToken(): string | null | undefined {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return undefined;
  }
}

// Jeton du stockage tel que ce document l'a lu à son chargement, puis écrit ou
// effacé lui-même. Le stockage est commun aux onglets : quand il porte autre
// chose, la session a changé hors de ce document
// (`subscribeToAuthTokenChanges`).
let lastSeenStoredToken: string | null = readStoredToken() ?? null;

// Jeton Bearer Sanctum reçu à la connexion ou à l'inscription.
export function getAuthToken(): string | null {
  return readStoredToken() ?? memoryToken;
}

export function setAuthToken(token: string): void {
  memoryToken = token;

  try {
    localStorage.setItem(STORAGE_KEY, token);
    lastSeenStoredToken = token;
  } catch {
    // Stockage indisponible : le jeton en mémoire suffit.
  }
}

export function clearAuthToken(): void {
  memoryToken = null;

  try {
    localStorage.removeItem(STORAGE_KEY);
    lastSeenStoredToken = null;
  } catch {
    // Rien à effacer si le stockage est indisponible.
  }
}

// Prévient quand le jeton rangé dans le navigateur n'est plus celui que ce
// document y a lu ou mis : une session a été ouverte ou fermée ailleurs
// (KAN-2 : la connexion par Google ou Facebook remplace la session de
// l'appareil). Le compte et les données affichés ici ne sont alors plus ceux
// du jeton que les prochaines requêtes enverraient.
// - `storage` : un autre onglet a écrit le jeton (le navigateur n'envoie cet
//   événement qu'aux autres documents, jamais à celui qui écrit) ;
// - `pageshow` avec `persisted` : la page revient du cache des pages
//   précédentes (retour arrière), où elle n'a rien su de ce qui s'est passé ;
// - retour de l'onglet au premier plan : filet pour un onglet mis en veille,
//   qui a pu manquer l'événement.
// `onChange` n'est appelé qu'une fois par changement : le document suit
// ensuite le jeton du stockage, copie en mémoire comprise. Un stockage
// illisible ne dit rien : il ne compte pas comme un changement. Un seul
// abonné, l'application (`app/providers.tsx`). Rend la fonction qui arrête
// l'écoute.
export function subscribeToAuthTokenChanges(onChange: () => void): () => void {
  const check = () => {
    const stored = readStoredToken();

    if (stored === undefined || stored === lastSeenStoredToken) {
      return;
    }

    lastSeenStoredToken = stored;
    memoryToken = stored;
    onChange();
  };
  const onStorage = (event: StorageEvent) => {
    // `key` vaut `null` quand tout le stockage est vidé.
    if (event.key === STORAGE_KEY || event.key === null) {
      check();
    }
  };
  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) {
      check();
    }
  };
  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      check();
    }
  };

  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', onPageShow);
  document.addEventListener('visibilitychange', onVisibilityChange);

  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', onPageShow);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
