import { cn } from '@/lib/utils';

import { MASS_STATUS_OPTIONS } from '../statuses';
import type { MassStatus } from '../types';

type MassStatusBadgeProps = {
  status: MassStatus;
  className?: string;
};

// Badge du statut du programme (KAN-110) : « Brouillon », « Prêt » ou
// « Terminé », de la forme des badges du temps et du cycle. Un lecteur
// d'écran entend « Statut : Brouillon ».
export function MassStatusBadge({ status, className }: MassStatusBadgeProps) {
  const option = MASS_STATUS_OPTIONS[status];

  return (
    <span
      className={cn(
        'inline-flex h-7 items-center rounded-lg px-2.5 text-[13px] font-semibold whitespace-nowrap',
        option.className,
        className,
      )}
    >
      <span className="sr-only">Statut : </span>
      {option.label}
    </span>
  );
}
