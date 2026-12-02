import { useMemo, useRef, useState, type ReactNode } from 'react';

import { UnsavedChangesDialog } from '@/components/common/unsaved-changes-dialog';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';

import type { MassPartDraft } from '../composition';
import {
  MassPartDraftsContext,
  type MassPartDrafts,
} from '../hooks/use-mass-part-drafts';

type MassPartDraftsProviderProps = {
  // Éléments de la messe telle que reçue : seules leurs saisies comptent.
  partIds: number[];
  children: ReactNode;
};

// Saisies non enregistrées des éléments d'une messe (KAN-107, revue de la PR) :
// gardées le temps de la modification, hors des éditeurs, que changer
// d'élément, replier une carte ou passer à l'aperçu démonte. Tant qu'il en
// reste une, quitter l'écran demande confirmation (`useUnsavedChangesGuard` :
// lien, retour arrière, fermeture ou rechargement de l'onglet).
//
// Le texte des saisies est rangé hors de l'état React : taper ne redessine pas
// toute la composition. L'état ne suit que les éléments qui en ont une, et
// seuls comptent ceux encore dans la messe : un élément retiré depuis un autre
// appareil, ou absent de la messe rechargée, ne retient pas la sortie pour une
// saisie que rien ne montre (revue de la PR).
export function MassPartDraftsProvider({
  partIds,
  children,
}: MassPartDraftsProviderProps) {
  const drafts = useRef(new Map<number, MassPartDraft>());
  const [draftIds, setDraftIds] = useState<ReadonlySet<number>>(() => new Set());
  const hasDrafts = partIds.some((id) => draftIds.has(id));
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

        setDraftIds((current) => {
          if (current.has(partId) === (draft !== null)) {
            return current;
          }

          const next = new Set(current);

          if (draft) {
            next.add(partId);
          } else {
            next.delete(partId);
          }

          return next;
        });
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
