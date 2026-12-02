import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType, type Location } from 'react-router';

// Positions de défilement de l'onglet, une par entrée de l'historique : gardées
// au défilement, rangées dans `sessionStorage` quand la page se ferme ou se
// recharge (clé `kantica-scroll-positions`).
const STORAGE_KEY = 'kantica-scroll-positions';

// Temps laissé à un écran pour afficher son contenu (données rechargées) avant
// de renoncer à la position gardée : large, pour un réseau mobile lent. Un
// geste ou un défilement de la personne arrête l'attente bien avant.
const RESTORE_TIMEOUT_MS = 10_000;

// Gestes de la personne : pendant l'attente, ils l'emportent sur la position
// gardée.
const USER_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

// Entrées gardées au plus : les plus anciennes sont oubliées (elles
// s'ouvriraient alors en haut).
const MAX_POSITIONS = 200;

function readPositions(): Map<string, number> {
  try {
    const parsed: unknown = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY) ?? '{}',
    );

    if (parsed !== null && typeof parsed === 'object') {
      return new Map(
        Object.entries(parsed).filter(
          (entry): entry is [string, number] =>
            typeof entry[1] === 'number' &&
            Number.isFinite(entry[1]) &&
            entry[1] >= 0,
        ),
      );
    }
  } catch {
    // Stockage indisponible ou illisible : on repart de zéro.
  }

  return new Map();
}

const positions = readPositions();
// Entrée de l'historique affichée : le défilement est noté sous sa clé.
let currentKey: string | null = null;
// Entrée dont la position est en train d'être rétablie : ses défilements,
// bornés par une page encore trop courte, ne sont pas notés, sans quoi la
// position gardée serait perdue si l'on repart avant la fin (revue de la PR).
let restoringKey: string | null = null;

// Document ouvert par une nouvelle navigation (adresse tapée, favori, lien
// partagé) et non par un rechargement ou un retour arrière : sa première
// entrée est neuve, elle s'ouvre en haut même si la même adresse avait une
// position plus tôt dans l'onglet (sa clé, « default », ne distingue pas les
// deux cas).
try {
  const [navigation] = performance.getEntriesByType(
    'navigation',
  ) as PerformanceNavigationTiming[];

  if (navigation?.type === 'navigate') {
    const state = window.history.state as { key?: unknown } | null;
    const key =
      typeof state?.key === 'string' && state.key !== 'default'
        ? state.key
        : `default:${window.location.pathname}${window.location.search}`;

    positions.delete(key);
  }
} catch {
  // Navigateur sans cette mesure : la position gardée est reprise.
}

// Le navigateur ne rétablit plus rien lui-même : c'est ce hook qui s'en charge,
// une fois l'écran affiché.
try {
  window.history.scrollRestoration = 'manual';
} catch {
  // Navigateur sans ce réglage : il rétablit lui-même, sans gêne.
}

// Note la position d'une entrée, la plus récente en dernier, et oublie les plus
// anciennes au-delà de `MAX_POSITIONS`.
function savePosition(key: string, top: number) {
  positions.delete(key);
  positions.set(key, top);

  for (const oldest of positions.keys()) {
    if (positions.size <= MAX_POSITIONS) {
      break;
    }

    positions.delete(oldest);
  }
}

// Clé d'une entrée de l'historique. La première entrée chargée sans état
// porte la clé « default » : on y ajoute l'adresse, pour qu'une adresse tapée
// à la main plus tard dans l'onglet ne reprenne pas la position d'une autre.
function getScrollKey(location: Location): string {
  return location.key === 'default'
    ? `default:${location.pathname}${location.search}`
    : location.key;
}

// Ramène la page à `top`. Si l'écran est encore trop court (données en cours
// de chargement), réessaie à chaque agrandissement de la page, jusqu'à
// l'atteindre, jusqu'à un geste de la personne ou au bout de 10 s ; pendant
// l'attente, la position gardée sous `key` reste `top`. Renvoie de quoi
// arrêter l'attente.
function restoreScroll(key: string, top: number): () => void {
  window.scrollTo(0, top);

  if (Math.abs(window.scrollY - top) < 1) {
    return () => {};
  }

  restoringKey = key;
  // Position où ce hook a laissé la page : un défilement qui s'en écarte vient
  // de la personne, y compris la barre de défilement tirée à la souris, que les
  // gestes écoutés ne signalent pas (revue de la PR).
  let applied = window.scrollY;

  const observer = new ResizeObserver(() => {
    window.scrollTo(0, top);
    applied = window.scrollY;

    if (Math.abs(applied - top) < 1) {
      stop();
    }
  });
  const onScroll = () => {
    if (Math.abs(window.scrollY - applied) >= 1) {
      stop();
    }
  };
  let timer = 0;
  const stop = () => {
    if (restoringKey === key) {
      restoringKey = null;
    }

    observer.disconnect();
    window.clearTimeout(timer);
    window.removeEventListener('scroll', onScroll);
    USER_EVENTS.forEach((type) => window.removeEventListener(type, stop));
  };

  observer.observe(document.body);
  timer = window.setTimeout(stop, RESTORE_TIMEOUT_MS);
  window.addEventListener('scroll', onScroll, { passive: true });
  USER_EVENTS.forEach((type) =>
    window.addEventListener(type, stop, { passive: true }),
  );

  return stop;
}

// Défilement entre les écrans, monté une fois par `RootLayout` :
// - un nouvel écran (lien, onglet, redirection : chemin différent) s'ouvre en
//   haut de la page ;
// - le retour arrière ou avant rétablit la position où l'écran avait été
//   quitté, une fois son contenu affiché (un écran qui recharge ses données à
//   l'ouverture, comme la fiche d'un chant, n'a pas encore sa hauteur quand la
//   navigation se termine : `ScrollRestoration` de React Router, qui ne
//   rétablit qu'une fois, retombait alors en haut) ; une entrée sans position
//   notée (ouverte avant le chargement de l'appli) s'ouvre en haut ;
// - une navigation qui ne change que les paramètres de l'adresse du même écran
//   (recherche et filtres du répertoire) ne déplace pas la page.
export function useScrollPositions() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousPathname = useRef<string | null>(null);
  const key = getScrollKey(location);
  const { pathname } = location;

  useEffect(() => {
    const onScroll = () => {
      if (currentKey !== null && currentKey !== restoringKey) {
        savePosition(currentKey, window.scrollY);
      }
    };
    // Rangées à la fermeture ou au rechargement de la page, et dès que
    // l'onglet passe en arrière-plan : sur un téléphone, un onglet supprimé
    // par le système ne reçoit pas toujours `pagehide` (revue de la PR).
    const savePositions = () => {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(Object.fromEntries(positions)),
        );
      } catch {
        // Stockage indisponible : les positions ne survivent pas au
        // rechargement.
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        savePositions();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', savePositions);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', savePositions);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Effet de mise en page : la clé change pendant le rendu du nouvel écran,
  // avant que le navigateur ne signale le défilement ramené par une page plus
  // courte, qui n'écrase donc pas la position de l'écran quitté.
  useLayoutEffect(() => {
    const previous = previousPathname.current;
    const previousKey = currentKey;

    currentKey = key;
    previousPathname.current = pathname;

    // Une entrée remplacée (frappe dans la recherche du répertoire) n'existe
    // plus dans l'historique : sa position ne servira plus.
    if (
      navigationType === 'REPLACE' &&
      previousKey !== null &&
      previousKey !== key
    ) {
      positions.delete(previousKey);
    }

    if (navigationType === 'POP') {
      const top = positions.get(key);

      if (top !== undefined) {
        return restoreScroll(key, top);
      }

      window.scrollTo(0, 0);
      savePosition(key, 0);

      return undefined;
    }

    if (pathname !== previous) {
      window.scrollTo(0, 0);
    }

    savePosition(key, window.scrollY);

    return undefined;
  }, [key, pathname, navigationType]);
}
