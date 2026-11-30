import type { ReactNode } from 'react';

import { formatRankingSince } from '../rankings';

type RankingsHeaderProps = {
  // Début de la période des classements (`meta.since`), connu une fois le
  // classement chargé : la ligne garde sa hauteur en attendant.
  since: string | undefined;
  actions?: ReactNode;
};

// En-tête de « Présences et Classements » (maquettes 03-Classements) : titre,
// période (« Présences depuis janvier 2023 » sous `lg`, « Depuis janvier 2023 »
// dès `lg`) et actions à droite.
export function RankingsHeader({ since, actions }: RankingsHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="-mt-2 text-4xl leading-tight">Présences et Classements</h1>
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
    </header>
  );
}
