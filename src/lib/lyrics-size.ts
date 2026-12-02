// Taille des paroles (KAN-25) : un cran autour de celle de la maquette (cran
// 0), à 2 px par cran (de 16 à 30 px sous `lg`, de 20 à 34 px dès `lg`). Le cran
// est gardé dans le navigateur (clé `kantica-lyrics-size`), avec une copie en
// mémoire si le stockage est indisponible (navigation privée, quota). Partagé :
// la fiche d'un chant le règle (« A− », « A+ »), l'écran « Préférences » aussi,
// et le compte l'enregistre (KAN-103) ; chacun est prévenu d'un changement.
const STORAGE_KEY = 'kantica-lyrics-size';

export const LYRICS_STEP_MIN = -3;
export const LYRICS_STEP_MAX = 4;

let memoryStep = 0;
// Un cran a été choisi dans ce navigateur (copie en mémoire, quand le stockage
// est indisponible).
let memoryChosen = false;
const listeners = new Set<() => void>();

export function clampLyricsStep(step: number): number {
  return Math.min(LYRICS_STEP_MAX, Math.max(LYRICS_STEP_MIN, step));
}

// Cran enregistré. Rien d'enregistré, ou stockage illisible : la copie en
// mémoire ; une valeur enregistrée mais illisible (modifiée à la main) vaut 0.
export function readLyricsStep(): number {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored === null) {
      return memoryStep;
    }

    const step = Number(stored);

    return Number.isInteger(step) ? clampLyricsStep(step) : 0;
  } catch {
    return memoryStep;
  }
}

// Cran choisi dans ce navigateur, ou null si personne n'en a choisi : le
// compte ne reçoit que ce cran-là, jamais la taille par défaut (KAN-103, revue
// de la PR).
export function readChosenLyricsStep(): number | null {
  try {
    if (localStorage.getItem(STORAGE_KEY) !== null) {
      return readLyricsStep();
    }
  } catch {
    // Stockage illisible : la copie en mémoire.
  }

  return memoryChosen ? memoryStep : null;
}

export function saveLyricsStep(step: number): void {
  const next = clampLyricsStep(step);

  if (next === readLyricsStep()) {
    return;
  }

  memoryStep = next;
  memoryChosen = true;

  try {
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    // Stockage indisponible : la copie en mémoire suffit.
  }

  listeners.forEach((listener) => listener());
}

// Oublie le cran choisi dans ce navigateur : retour à la taille de la maquette
// (cran 0), sans choix. Sert quand un autre compte se connecte sur ce
// navigateur (KAN-103).
export function clearLyricsStep(): void {
  const changed = readChosenLyricsStep() !== null;

  memoryStep = 0;
  memoryChosen = false;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Stockage indisponible : la copie en mémoire suffit.
  }

  if (changed) {
    listeners.forEach((listener) => listener());
  }
}

// Abonnement aux changements de cran (`useSyncExternalStore`).
export function subscribeLyricsStep(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}
