import { useParams } from 'react-router';

import { MassLoader } from '../components/mass-loader';
import { MassNotFound } from '../components/mass-not-found';
import { MassFollow } from '../components/mass-follow';
import { MassReading } from '../components/mass-reading';
import { PublicFooter } from '../components/public-footer';
import { PublicLoader } from '../components/public-loader';
import { PublicMassHeader } from '../components/public-mass-header';
import { PublicNotFound } from '../components/public-not-found';
import { useIsMember } from '../hooks/use-is-member';
import { usePublicMass } from '../hooks/use-public-mass';
import { parseMassUuid } from '../reading';

// Programme public (KAN-11, maquettes 05-Messes-et-PPTX/{mobile,web}/06-
// Programme-public), lu sans connexion : refusé pour un brouillon. Déroulé
// complet depuis KAN-111 (`MassFollow`).
function PublicMassView({ uuid }: { uuid: string }) {
  const query = usePublicMass(uuid);

  return (
    <PublicLoader query={query} loadingLabel="Chargement du programme…">
      {(mass) => (
        <>
          <PublicMassHeader mass={mass} />
          <MassFollow parts={mass.parts} />
          <PublicFooter />
        </>
      )}
    </PublicLoader>
  );
}

// Programme d'une messe en lecture (KAN-105, `/masses/:uuid`) : ouvert par une
// ligne de la liste des messes, c'est aussi le lien partagé. Un membre connecté
// le lit dans l'application, avec le statut, l'animation, « Modifier » et le
// partage ; un visiteur, ou un compte en attente, lit le programme public. Une
// adresse qui n'est pas un UUID (ancien numéro compris) est introuvable, sans
// appel au back. `key` : une autre messe repart d'un état propre.
export function MassPage() {
  const { uuid: value } = useParams();
  const uuid = parseMassUuid(value);
  const member = useIsMember();

  if (uuid === null) {
    return member ? <MassNotFound /> : <PublicNotFound />;
  }

  return member ? (
    <MassLoader key={uuid} uuid={uuid}>
      {(mass) => <MassReading mass={mass} />}
    </MassLoader>
  ) : (
    <PublicMassView key={uuid} uuid={uuid} />
  );
}
