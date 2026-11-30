import { cn } from '@/lib/utils';

import type { LiturgicalCycle } from '../types';
import { getCycleLabel } from '../utils';

type CycleBadgeProps = {
  cycle: LiturgicalCycle;
  className?: string;
};

// Badge du cycle (maquettes 05-Messes-et-PPTX) : fond gris, « Année A ». En
// sombre, `muted` est le gris des cartes : le badge prend `secondary`.
export function CycleBadge({ cycle, className }: CycleBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center rounded-lg bg-muted px-2.5 text-[13px] font-semibold whitespace-nowrap text-foreground/80 dark:bg-secondary',
        className,
      )}
    >
      {getCycleLabel(cycle)}
    </span>
  );
}
