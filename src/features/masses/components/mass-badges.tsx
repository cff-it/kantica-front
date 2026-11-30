import { cn } from '@/lib/utils';

import type { Mass } from '../types';
import { CycleBadge } from './cycle-badge';
import { SeasonBadge } from './season-badge';

type MassBadgesProps = {
  mass: Pick<Mass, 'liturgical_season' | 'prayer_cycle'>;
  className?: string;
};

// Temps liturgique puis cycle, sous le nom de la messe (cartes mobiles). Une
// messe sans cycle (créée avant KAN-21) n'a que le temps.
export function MassBadges({ mass, className }: MassBadgesProps) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      <SeasonBadge season={mass.liturgical_season} />
      {mass.prayer_cycle ? <CycleBadge cycle={mass.prayer_cycle} /> : null}
    </div>
  );
}
