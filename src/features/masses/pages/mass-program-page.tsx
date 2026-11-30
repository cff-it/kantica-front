import { useParams } from 'react-router';

import { MassNotFound } from '../components/mass-not-found';
import { MassProgram } from '../components/mass-program';
import { MassProgramLoader } from '../components/mass-program-loader';
import { parseMassId } from '../composition';

// Programme d'une messe (KAN-5) et génération du PPTX (KAN-19), maquettes
// 05-Messes-et-PPTX/{mobile,web}/04-Previsualisation-PPTX : ouvert par
// « Prévisualiser le programme » de la composition, pour tous les rôles.
export function MassProgramPage() {
  const { id } = useParams();
  const massId = parseMassId(id);

  if (massId === null) {
    return <MassNotFound />;
  }

  return (
    <MassProgramLoader key={massId} id={massId}>
      {(program) => <MassProgram program={program} />}
    </MassProgramLoader>
  );
}
