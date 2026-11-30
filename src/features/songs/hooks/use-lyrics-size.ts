import { useEffect, useState } from 'react';

const STORAGE_KEY = 'kantica-lyrics-size';

// Crans de la taille des paroles autour de celle de la maquette (cran 0), à
// 2 px par cran : de 16 à 30 px autour de 22 px sous `lg`, de 20 à 34 px autour
// de 26 px dès `lg`. 16 px reste le minimum du texte courant.
export const LYRICS_STEP_MIN = -3;
export const LYRICS_STEP_MAX = 4;

// Copie en mémoire : si le stockage du navigateur est indisponible (navigation
// privée, quota), le réglage tient jusqu'au rechargement de la page.
let memoryStep = 0;

function clampStep(step: number): number {
  return Math.min(LYRICS_STEP_MAX, Math.max(LYRICS_STEP_MIN, step));
}

// Cran enregistré. Rien d'enregistré, ou stockage illisible : la copie en
// mémoire ; une valeur enregistrée mais illisible (modifiée à la main) vaut 0.
function readStep(): number {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored === null) {
      return memoryStep;
    }

    const step = Number(stored);

    return Number.isInteger(step) ? clampStep(step) : 0;
  } catch {
    return memoryStep;
  }
}

function saveStep(step: number): void {
  memoryStep = step;

  try {
    localStorage.setItem(STORAGE_KEY, String(step));
  } catch {
    // Stockage indisponible : la copie en mémoire suffit.
  }
}

// Taille des paroles de la fiche du cantique (KAN-25), réglée par « A− » et
// « A+ ». Le cran est gardé dans le navigateur (clé `kantica-lyrics-size`) : la
// fiche suivante, ou la même après un rechargement, s'ouvre à la même taille.
// Un seul cran pour les deux mises en page, chacune partant de sa maquette.
//
// Le cran suivant part de l'état à jour (mise à jour fonctionnelle) : deux
// appuis rapprochés, traités avant un nouveau rendu, avancent de deux crans.
// L'enregistrement suit chaque changement (effet), hors de la mise à jour, qui
// doit rester pure.
export function useLyricsSize() {
  const [step, setStep] = useState(readStep);

  useEffect(() => {
    saveStep(step);
  }, [step]);

  const changeBy = (delta: number) =>
    setStep((current) => clampStep(current + delta));

  return {
    step,
    canShrink: step > LYRICS_STEP_MIN,
    canGrow: step < LYRICS_STEP_MAX,
    shrink: () => changeBy(-1),
    grow: () => changeBy(1),
  };
}

export type LyricsSize = ReturnType<typeof useLyricsSize>;
