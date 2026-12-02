import { useParams } from 'react-router';

import { MassEdit } from '../components/mass-edit';
import { MassLoader } from '../components/mass-loader';
import { MassNotFound } from '../components/mass-not-found';
import { parseMassUuid } from '../reading';

// Modification d'une messe (KAN-105, `/masses/:uuid/edit`) : composition (KAN-7,
// KAN-17, maquettes 05-Messes-et-PPTX/{mobile,web}/03-Composition-messe) et
// aperçu du programme avec son PPTX (KAN-5, KAN-19), pour tous les rôles.
// Ouverte par « Modifier » (liste et lecture), « Créer la messe » et la
// duplication. `key` : une autre messe repart d'un état propre (partie choisie,
// dépliée).
export function MassEditPage() {
  const { uuid: value } = useParams();
  const uuid = parseMassUuid(value);

  if (uuid === null) {
    return <MassNotFound />;
  }

  return (
    <MassLoader key={uuid} uuid={uuid}>
      {(mass) => <MassEdit mass={mass} />}
    </MassLoader>
  );
}
