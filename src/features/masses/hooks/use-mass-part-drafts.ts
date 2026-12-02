import { createContext, useContext } from 'react';

import type { MassPartDraft } from '../composition';

export type MassPartDrafts = {
  get: (partId: number) => MassPartDraft | undefined;
  // `null` : plus rien à garder (saisie enregistrée ou revenue aux valeurs
  // enregistrées, élément retiré).
  set: (partId: number, draft: MassPartDraft | null) => void;
};

// Saisies non enregistrées des éléments d'une messe (KAN-107), tenues par
// `MassPartDraftsProvider` autour de la modification de la messe : changer
// d'élément, replier sa carte ou passer à l'aperçu démonte l'éditeur sans
// perdre ce qui a été tapé (revue de la PR).
export const MassPartDraftsContext = createContext<MassPartDrafts | null>(null);

// Sans fournisseur (éditeur monté ailleurs), rien n'est gardé.
const NO_DRAFTS: MassPartDrafts = {
  get: () => undefined,
  set: () => {},
};

export function useMassPartDrafts(): MassPartDrafts {
  return useContext(MassPartDraftsContext) ?? NO_DRAFTS;
}
