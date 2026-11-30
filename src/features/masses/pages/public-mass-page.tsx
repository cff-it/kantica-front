import { useParams } from 'react-router';

import { PublicFooter } from '../components/public-footer';
import { PublicLoader } from '../components/public-loader';
import { PublicMassHeader } from '../components/public-mass-header';
import { PublicProgram } from '../components/public-program';
import { usePublicMass } from '../hooks/use-public-mass';

// Programme public d'une messe (KAN-11, maquettes 05-Messes-et-PPTX/{mobile,
// web}/06-Programme-public) : ouvert par le lien de partage, sans connexion.
export function PublicMassPage() {
  const { token = '' } = useParams();
  const query = usePublicMass(token);

  return (
    <PublicLoader query={query} loadingLabel="Chargement du programme…">
      {(mass) => (
        <>
          <PublicMassHeader mass={mass} />
          <PublicProgram token={token} parts={mass.parts} />
          <PublicFooter />
        </>
      )}
    </PublicLoader>
  );
}
