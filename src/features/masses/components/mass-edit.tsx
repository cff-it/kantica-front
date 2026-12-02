import { useSearchParams } from 'react-router';

import type { MassEditView } from '@/lib/paths';

import type { MassComposition as MassCompositionData } from '../types';
import { MassComposition } from './mass-composition';
import { MassEditHeader } from './mass-edit-header';
import { MassPartDraftsProvider } from './mass-part-drafts-provider';
import { MassProgramPreview } from './mass-program';
import { MassProgramLoader } from './mass-program-loader';
import { MassReadingsBar } from './mass-readings-bar';

// Modification d'une messe (KAN-105, `/masses/:uuid/edit`) : l'en-tête, puis la
// composition (KAN-7, KAN-17), précédée des lectures du jour (KAN-109), ou
// l'aperçu du programme et son PPTX (KAN-5,
// KAN-19), l'ancien écran « Programme » fusionné ici. La vue est dans l'adresse
// (`?view=preview`) : l'ancienne adresse du programme y mène, et un
// rechargement la garde. Changer de vue remplace l'entrée de l'historique : le
// retour arrière quitte la modification. Seul `view` change, les autres
// paramètres de l'adresse restent (revue de la PR). Les saisies non enregistrées
// des éléments (KAN-107) sont gardées d'une vue à l'autre, et retiennent la
// sortie de l'écran (`MassPartDraftsProvider`).
export function MassEdit({ mass }: { mass: MassCompositionData }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const view: MassEditView =
    searchParams.get('view') === 'preview' ? 'preview' : 'composition';

  const changeView = (next: MassEditView) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);

        if (next === 'preview') {
          params.set('view', 'preview');
        } else {
          params.delete('view');
        }

        return params;
      },
      { replace: true },
    );
  };

  return (
    <MassPartDraftsProvider partIds={mass.parts.map((part) => part.id)}>
      <MassEditHeader mass={mass} view={view} onViewChange={changeView} />
      {view === 'preview' ? (
        <MassProgramLoader uuid={mass.uuid}>
          {(program) => <MassProgramPreview program={program} />}
        </MassProgramLoader>
      ) : (
        <>
          <MassReadingsBar mass={mass} />
          <MassComposition mass={mass} />
        </>
      )}
    </MassPartDraftsProvider>
  );
}
