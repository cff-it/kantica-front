import { ChevronLeft, FileMusic, Pencil } from 'lucide-react';
import { Link } from 'react-router';

import { TextSizeButtons } from '@/components/common/text-size-buttons';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { Button } from '@/components/ui/button';
import { useLyricsSize } from '@/hooks/use-lyrics-size';
import { getSongEditPath, getSongScoresPath, paths } from '@/lib/paths';

import type { SongDetail } from '../types';
import { SongDetailToolbar } from './song-detail-toolbar';
import { SongLyrics } from './song-lyrics';
import { SongMassSetting } from './song-mass-setting';
import { SongMedia } from './song-media';
import { SongMeta } from './song-meta';

type SongDetailViewProps = {
  song: SongDetail;
};

// Fiche du cantique (KAN-25, maquettes 03-Repertoire-et-voix « Fiche cantique »
// et 02-Mode-sombre-et-charte). Deux mises en page, une seule bascule (`lg`) :
// - mobile : barre du haut (`SongDetailToolbar`), titre, auteur et référence,
//   puis les paroles ;
// - web : fil « ‹ Répertoire », titre avec « A− », « A+ », « Mode sombre » et
//   « Modifier » à droite, auteur et référence, paroles en colonne centrée.
// Le crayon et « Modifier » n'apparaissent que si le back le permet
// (`can.update`, droit « gérer le répertoire ») ; ils ouvrent « Modifier le
// cantique », qui a aussi les partitions. Sans lui, qui peut déposer des
// partitions (`can.manage_scores`, KAN-114) a « Partitions » à la place.
export function SongDetailView({ song }: SongDetailViewProps) {
  const size = useLyricsSize();
  const canUpdate = song.can.update;
  const canManageScores = song.can.manage_scores;

  return (
    <>
      <SongDetailToolbar
        songId={song.id}
        canUpdate={canUpdate}
        canManageScores={canManageScores}
        size={size}
      />

      {/* `px-2` : sur la maquette mobile, le contenu est à 24 px des bords. */}
      <div className="px-2 lg:px-0">
        {/* `-mt-4` : le fil remonte dans le `py-10` de `AppLayout`, et le titre
            le suit à la hauteur de la maquette. */}
        <Link
          to={paths.songs}
          className="-ml-1 hidden min-h-11 items-center gap-1 rounded-lg pr-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:-mt-4 lg:inline-flex"
        >
          <ChevronLeft aria-hidden className="size-5 shrink-0" />
          Répertoire
        </Link>

        <div className="mt-5.25 flex items-center justify-between gap-6 lg:mt-0">
          <h1 className="text-[2.125rem] leading-tight wrap-anywhere lg:text-4xl">
            {song.title}
          </h1>
          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
            <TextSizeButtons size={size} />
            <ThemeToggle withLabel />
            {canUpdate ? (
              <Button
                asChild
                variant="outline"
                className="h-11 gap-2 rounded-xl border-input bg-card px-4 text-base font-semibold text-link hover:text-link dark:bg-card"
              >
                <Link
                  to={getSongEditPath(song.id)}
                  aria-label="Modifier le chant"
                >
                  <Pencil aria-hidden className="size-5" />
                  Modifier
                </Link>
              </Button>
            ) : canManageScores ? (
              <Button
                asChild
                variant="outline"
                className="h-11 gap-2 rounded-xl border-input bg-card px-4 text-base font-semibold text-link hover:text-link dark:bg-card"
              >
                <Link
                  to={getSongScoresPath(song.id)}
                  aria-label="Partitions du chant"
                >
                  <FileMusic aria-hidden className="size-5" />
                  Partitions
                </Link>
              </Button>
            ) : null}
          </div>
        </div>

        {/* Noms usuels (KAN-98) : sous le titre, les autres noms du chant. */}
        {song.aliases && song.aliases.length > 0 ? (
          <p className="mt-1.5 text-lg wrap-anywhere text-muted-foreground lg:mt-2">
            {`Aussi appelé : ${song.aliases.join(' · ')}`}
          </p>
        ) : null}
        <SongMeta
          author={song.author}
          reference={song.reference}
          categories={song.categories ?? []}
          libretti={song.libretti ?? []}
        />
        <SongMedia links={song.links ?? []} scores={song.scores ?? []} />
        {song.mass_setting ? (
          <SongMassSetting songId={song.id} massSetting={song.mass_setting} />
        ) : null}
        <SongLyrics sections={song.sections ?? []} step={size.step} />
      </div>
    </>
  );
}
