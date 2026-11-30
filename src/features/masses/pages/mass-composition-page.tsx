import { useParams } from 'react-router';

import { MassComposition } from '../components/mass-composition';
import { MassLoader } from '../components/mass-loader';
import { MassNotFound } from '../components/mass-not-found';
import { parseMassId } from '../composition';

// Composition d'une messe (KAN-7 et KAN-17), maquettes 05-Messes-et-PPTX/
// {mobile,web}/03-Composition-messe : ouverte par « Créer et composer »,
// « Composer » et les cartes de la liste, pour tous les rôles. `key` : un autre
// identifiant repart d'un état propre (partie choisie, dépliée).
export function MassCompositionPage() {
  const { id } = useParams();
  const massId = parseMassId(id);

  if (massId === null) {
    return <MassNotFound />;
  }

  return (
    <MassLoader key={massId} id={massId}>
      {(mass) => <MassComposition mass={mass} />}
    </MassLoader>
  );
}
