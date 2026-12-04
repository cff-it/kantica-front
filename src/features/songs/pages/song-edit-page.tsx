import { useParams } from 'react-router';

import { SongForm } from '../components/song-form';
import { SongLoader } from '../components/song-loader';
import { SongNotFound } from '../components/song-not-found';
import { parseSongId } from '../utils';

// « Modifier le chant » (droit « gérer le répertoire ») : le formulaire d'un
// chant, prérempli.
// `key` repart d'un formulaire neuf quand on passe d'un cantique à un autre.
// Ouvert par le crayon de la fiche (KAN-25), où il revient après « Annuler »
// ou l'enregistrement.
export function SongEditPage() {
  const songId = parseSongId(useParams().id);

  if (songId === undefined) {
    return <SongNotFound />;
  }

  return (
    <SongLoader key={songId} id={songId}>
      {(song) => <SongForm song={song} />}
    </SongLoader>
  );
}
