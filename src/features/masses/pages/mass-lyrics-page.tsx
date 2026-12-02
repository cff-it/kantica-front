import { useParams } from 'react-router';

import { MassLoader } from '../components/mass-loader';
import { MassNotFound } from '../components/mass-not-found';
import { ProgramSongNotFound } from '../components/program-song-not-found';
import { PublicFooter } from '../components/public-footer';
import { PublicLoader } from '../components/public-loader';
import { PublicLyrics } from '../components/public-lyrics';
import { PublicNotFound } from '../components/public-not-found';
import { useIsMember } from '../hooks/use-is-member';
import { usePublicMassLyrics } from '../hooks/use-public-mass';
import { getPartLyrics, parseMassUuid, parsePartId } from '../reading';

type LyricsProps = {
  uuid: string;
  partId: number;
};

// Sans connexion : les paroles de la route publique (refusées pour un
// brouillon).
function PublicMassLyrics({ uuid, partId }: LyricsProps) {
  const query = usePublicMassLyrics(uuid, partId);

  return (
    <PublicLoader query={query} loadingLabel="Chargement des paroles…">
      {(lyrics) => (
        <>
          <PublicLyrics uuid={uuid} lyrics={lyrics} />
          <PublicFooter />
        </>
      )}
    </PublicLoader>
  );
}

// Connecté : les paroles tirées de la composition, brouillon compris.
function MemberMassLyrics({ uuid, partId }: LyricsProps) {
  return (
    <MassLoader uuid={uuid}>
      {(mass) => {
        const lyrics = getPartLyrics(mass, partId);

        return lyrics ? (
          <div className="mx-auto w-full max-w-190">
            <PublicLyrics uuid={uuid} lyrics={lyrics} brand={false} />
          </div>
        ) : (
          <ProgramSongNotFound uuid={uuid} />
        );
      }}
    </MassLoader>
  );
}

// Paroles d'un chant du programme (KAN-11, lien « Paroles », `/masses/:uuid/
// parts/:partId` depuis KAN-105), avec ou sans connexion, comme le programme.
export function MassLyricsPage() {
  const { uuid: value, partId: partValue } = useParams();
  const uuid = parseMassUuid(value);
  // Un identifiant illisible donne 0 : introuvable, comme une partie inconnue.
  const partId = parsePartId(partValue) ?? 0;
  const member = useIsMember();

  if (uuid === null) {
    return member ? <MassNotFound /> : <PublicNotFound />;
  }

  return member ? (
    <MemberMassLyrics key={`${uuid}-${partId}`} uuid={uuid} partId={partId} />
  ) : (
    <PublicMassLyrics key={`${uuid}-${partId}`} uuid={uuid} partId={partId} />
  );
}
