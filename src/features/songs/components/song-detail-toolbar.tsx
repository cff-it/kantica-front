import { ChevronLeft, FileMusic, Pencil } from 'lucide-react';
import { Link } from 'react-router';

import { TextSizeButtons } from '@/components/common/text-size-buttons';
import { ThemeToggle } from '@/components/common/theme-toggle';
import type { LyricsSize } from '@/hooks/use-lyrics-size';
import { getSongEditPath, getSongScoresPath, paths } from '@/lib/paths';
import { cn } from '@/lib/utils';

type SongDetailToolbarProps = {
  songId: number;
  canUpdate: boolean;
  // Dépôt des partitions sans `canUpdate` (KAN-114) : « Partitions du chant ».
  canManageScores: boolean;
  size: LyricsSize;
};

const ICON_LINK =
  'grid size-11 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50';

// Barre du haut de la fiche sous `lg` (maquette mobile « Fiche cantique ») :
// retour au répertoire, « A− », « A+ », thème clair ou sombre (le même réglage
// que dans Profil) et, pour qui peut modifier le cantique, le crayon ; pour qui
// ne peut que déposer des partitions, l'icône des partitions (KAN-114). Elle
// reste collée en haut de l'écran pendant la lecture.
export function SongDetailToolbar({
  songId,
  canUpdate,
  canManageScores,
  size,
}: SongDetailToolbarProps) {
  return (
    // `-mx-4 -mt-6` : la barre déborde du `px-4 py-6` de `AppLayout` et touche
    // le haut et les bords de l'écran.
    <header className="sticky top-0 z-20 -mx-4 -mt-6 flex items-center border-b bg-background px-4 pt-2.5 pb-2.25 lg:hidden">
      <Link
        to={paths.songs}
        aria-label="Retour au répertoire"
        className={cn('-ml-1', ICON_LINK)}
      >
        <ChevronLeft aria-hidden className="size-6" />
      </Link>
      <div className="-mr-1 ml-auto flex items-center gap-1">
        <TextSizeButtons size={size} />
        <ThemeToggle />
        {canUpdate ? (
          <Link
            to={getSongEditPath(songId)}
            aria-label="Modifier le chant"
            className={ICON_LINK}
          >
            <Pencil aria-hidden className="size-5" />
          </Link>
        ) : canManageScores ? (
          <Link
            to={getSongScoresPath(songId)}
            aria-label="Partitions du chant"
            className={ICON_LINK}
          >
            <FileMusic aria-hidden className="size-5" />
          </Link>
        ) : null}
      </div>
    </header>
  );
}
