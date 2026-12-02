import { Navigate, useParams } from 'react-router';

import { getMassLyricsPath, getMassPath } from '@/lib/paths';

import { PublicLoader } from '../components/public-loader';
import { useLegacyMassLink } from '../hooks/use-public-mass';
import { parsePartId } from '../reading';

// Ancien lien de partage d'un programme (KAN-11, `/public/masses/:token`, et
// ses paroles), déjà envoyé : il mène à la nouvelle adresse de la messe
// (KAN-105), sans connexion. Jeton inconnu : « Programme introuvable ». La
// nouvelle adresse applique la règle du brouillon.
export function LegacyMassLinkPage() {
  const { token = '', partId: partValue } = useParams();
  const partId = parsePartId(partValue);
  const query = useLegacyMassLink(token);

  return (
    <PublicLoader query={query} loadingLabel="Ouverture du programme…">
      {({ uuid }) => (
        <Navigate
          replace
          to={partId ? getMassLyricsPath(uuid, partId) : getMassPath(uuid)}
        />
      )}
    </PublicLoader>
  );
}
