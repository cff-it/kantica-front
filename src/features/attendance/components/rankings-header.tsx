import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { paths } from '@/lib/paths';

import { formatRankingSince } from '../rankings';

type RankingsHeaderProps = {
  // Début de la période des classements (`meta.since`), connu une fois le
  // classement chargé : la ligne garde sa hauteur en attendant.
  since: string | undefined;
  actions?: ReactNode;
};

// En-tête des « Classements » (maquettes 03-Classements) : retour à la liste
// des événements (KAN-118), titre, période (« Présences depuis janvier 2023 »
// sous `lg`, « Depuis janvier 2023 » dès `lg`) et actions à droite.
export function RankingsHeader({ since, actions }: RankingsHeaderProps) {
  return (
    <header>
      <Link
        to={paths.events}
        className="-mt-3 -ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:-mt-3.5"
      >
        <ChevronLeft aria-hidden className="size-6 lg:size-5" />
        Événements
      </Link>
      <div className="mt-1 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl leading-tight">Classements</h1>
          <p className="min-h-6 text-muted-foreground">
            {since ? (
              <>
                <span className="lg:hidden">Présences depuis </span>
                <span className="max-lg:hidden">Depuis </span>
                {formatRankingSince(since)}
              </>
            ) : null}
          </p>
        </div>
        {actions}
      </div>
    </header>
  );
}
