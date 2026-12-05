import { useCallback, useState } from 'react';

import { keepSelection } from '../slides';
import type { MassSlide } from '../types';

type SlideSelection = {
  uuid: string | null;
  index: number;
};

// Diapositive choisie dans une liste qui peut changer (KAN-124) : celle de
// l'écran des diapositives, tenue par l'écran depuis KAN-128 (« Projeter » part
// d'elle, la dernière projetée devient le choix), et celle qu'affiche la
// projection. Une diapositive qui disparaît (supprimée, réinitialisation)
// laisse la place choisie à celle qui la suit (`keepSelection`) ; la place
// retenue suit la diapositive choisie, et un changement suivant de la liste
// part de là (motif « ajuster un état pendant le rendu »). Liste vide : `uuid`
// vaut `null` et `index` -1.
export function useSlideSelection(slides: MassSlide[], initialIndex = 0) {
  const [selection, setSelection] = useState<SlideSelection>(() => ({
    uuid: slides[initialIndex]?.uuid ?? null,
    index: initialIndex,
  }));
  const uuid = keepSelection(slides, selection.uuid, selection.index);
  const index = slides.findIndex((slide) => slide.uuid === uuid);

  if (uuid !== selection.uuid || index !== selection.index) {
    setSelection({ uuid, index });
  }

  const select = useCallback((next: string, position: number) => {
    setSelection({ uuid: next, index: position });
  }, []);

  return { uuid, index, select };
}
