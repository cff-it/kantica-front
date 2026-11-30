import { useParams } from 'react-router';

import { parseMassId } from '../composition';
import { PublicFooter } from '../components/public-footer';
import { PublicLoader } from '../components/public-loader';
import { PublicLyrics } from '../components/public-lyrics';
import { usePublicMassLyrics } from '../hooks/use-public-mass';

// Paroles d'un cantique du programme public (KAN-11), sans connexion.
export function PublicMassLyricsPage() {
  const { token = '', partId } = useParams();
  // Un identifiant illisible donne 0 : le back répond 404 (« Programme
  // introuvable »), comme pour une partie inconnue.
  const id = parseMassId(partId) ?? 0;
  const query = usePublicMassLyrics(token, id);

  return (
    <PublicLoader query={query} loadingLabel="Chargement des paroles…">
      {(lyrics) => (
        <>
          <PublicLyrics token={token} lyrics={lyrics} />
          <PublicFooter />
        </>
      )}
    </PublicLoader>
  );
}
