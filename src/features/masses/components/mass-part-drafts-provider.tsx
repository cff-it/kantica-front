import { useMemo, useRef, useState, type ReactNode } from 'react';

import { UnsavedChangesDialog } from '@/components/common/unsaved-changes-dialog';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';

import type { MassPartDraft } from '../composition';
import {
  MassPartDraftsContext,
  type MassPartDrafts,
} from '../hooks/use-mass-part-drafts';

// Saisies non enregistrées des éléments d'une messe (KAN-107, revue de la PR) :
// gardées le temps de la modification, hors des éditeurs, que changer
// d'élément, replier une carte ou passer à l'aperçu démonte. Tant qu'il en
// reste une, quitter l'écran demande confirmation (`useUnsavedChangesGuard` :
// lien, retour arrière, fermeture ou rechargement de l'onglet). Les saisies sont
// rangées hors de l'état React : taper ne redessine pas toute la composition,
// seul le passage à « une saisie au moins » ou à « aucune » le fait.
export function MassPartDraftsProvider({ children }: { children: ReactNode }) {
  const drafts = useRef(new Map<number, MassPartDraft>());
  const [hasDrafts, setHasDrafts] = useState(false);
  const { blocker } = useUnsavedChangesGuard(hasDrafts);
  const value = useMemo<MassPartDrafts>(
    () => ({
      get: (partId) => drafts.current.get(partId),
      set: (partId, draft) => {
        if (draft) {
          drafts.current.set(partId, draft);
        } else {
          drafts.current.delete(partId);
        }

        setHasDrafts(drafts.current.size > 0);
      },
    }),
    [],
  );

  return (
    <MassPartDraftsContext value={value}>
      {children}
      <UnsavedChangesDialog blocker={blocker} />
    </MassPartDraftsContext>
  );
}
