import { ChevronLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { getSongPath } from '@/lib/paths';

import { SongLoader } from '../components/song-loader';
import { SongNotFound } from '../components/song-not-found';
import { SongScoresField } from '../components/song-scores-field';
import { parseSongId } from '../utils';

// « Partitions du chant » (KAN-114, aucune maquette) : pour qui peut déposer
// des partitions sans gérer le répertoire (le formulaire du chant, qu'il
// n'ouvre pas, a le même bloc). Ouvert par « Partitions » de la fiche, où
// ramène le retour. Le bloc lit les partitions dans le cache du chant : chaque
// envoi, masquage ou retrait le recharge.
export function SongScoresPage() {
  const songId = parseSongId(useParams().id);

  if (songId === undefined) {
    return <SongNotFound />;
  }

  return (
    <SongLoader key={songId} id={songId}>
      {(song) => (
        <div className="lg:max-w-2xl">
          <header className="space-y-2 pb-6">
            <Link
              to={getSongPath(song.id)}
              aria-label="Retour à la fiche du chant"
              className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <ChevronLeft
                aria-hidden
                className="size-6 text-foreground lg:size-5 lg:text-link"
              />
              <span className="hidden lg:inline">Fiche du chant</span>
            </Link>
            <h1 className="text-4xl wrap-anywhere">{song.title}</h1>
            <p className="text-lg text-muted-foreground">
              Ajoutez, masquez ou retirez les partitions de ce chant.
            </p>
          </header>
          <div className="lg:rounded-2xl lg:border lg:bg-card lg:p-6">
            <SongScoresField
              songId={song.id}
              scores={song.scores ?? []}
              standalone
            />
          </div>
        </div>
      )}
    </SongLoader>
  );
}
