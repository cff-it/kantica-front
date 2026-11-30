import { cn } from '@/lib/utils';

import type { LiturgicalSeason } from '../types';
import { getSeasonOption } from '../utils';

type SeasonBadgeProps = {
  season: LiturgicalSeason;
  className?: string;
};

// Badge du temps liturgique (maquettes 05-Messes-et-PPTX) : contour, pastille
// de la couleur liturgique et nom (« ● Temps ordinaire »). Libellé de 13 px,
// relevé sur les maquettes, comme les autres repères des listes.
export function SeasonBadge({ season, className }: SeasonBadgeProps) {
  const { label, dotClassName } = getSeasonOption(season);

  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-[13px] font-semibold whitespace-nowrap',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn('size-2.5 shrink-0 rounded-[3px]', dotClassName)}
      />
      {label}
    </span>
  );
}
