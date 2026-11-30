import { useParams } from 'react-router';

import { SongDetailView } from '../components/song-detail-view';
import { SongLoader } from '../components/song-loader';
import { SongNotFound } from '../components/song-not-found';
import { parseSongId } from '../utils';

// Fiche du cantique (KAN-25), ouverte depuis une ligne du répertoire, pour tous
// les rôles. `key` repart d'une fiche neuve quand on passe d'un cantique à un
// autre.
export function SongDetailPage() {
  const songId = parseSongId(useParams().id);

  if (songId === undefined) {
    return <SongNotFound />;
  }

  return (
    <SongLoader key={songId} id={songId}>
      {(song) => <SongDetailView song={song} />}
    </SongLoader>
  );
}
