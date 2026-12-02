import { useSyncExternalStore } from 'react';

import {
  LYRICS_STEP_MAX,
  LYRICS_STEP_MIN,
  readLyricsStep,
  saveLyricsStep,
  subscribeLyricsStep,
} from '@/lib/lyrics-size';

// Taille des paroles de la fiche du chant (KAN-25), réglée par « A− » et
// « A+ » (fiche, et « Préférences » depuis KAN-103). Le cran vit dans `lib/lyrics-size.ts` (navigateur, copie en mémoire) :
// la fiche suivante, ou la même après un rechargement, s'ouvre à la même
// taille ; un changement fait ailleurs (« Préférences », cran du compte repris
// à la connexion, KAN-103) la suit aussitôt. Un seul cran pour les deux mises
// en page, chacune partant de sa maquette.
//
// Le cran suivant part du cran enregistré, lu à chaque appui : deux appuis
// rapprochés avancent de deux crans.
export function useLyricsSize() {
  const step = useSyncExternalStore(subscribeLyricsStep, readLyricsStep);
  const changeBy = (delta: number) => saveLyricsStep(readLyricsStep() + delta);

  return {
    step,
    canShrink: step > LYRICS_STEP_MIN,
    canGrow: step < LYRICS_STEP_MAX,
    shrink: () => changeBy(-1),
    grow: () => changeBy(1),
  };
}

export type LyricsSize = ReturnType<typeof useLyricsSize>;
