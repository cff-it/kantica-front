import { cn } from '@/lib/utils';

import type { EventStatus } from '../types';
import { EVENT_STATUS_LABELS } from '../utils';

const STATUS_CLASSES: Record<EventStatus, string> = {
  upcoming: 'bg-secondary text-secondary-foreground',
  ongoing: 'bg-success-soft text-success-soft-foreground',
  finished: 'bg-muted text-muted-foreground',
  cancelled: 'bg-destructive/10 text-destructive',
};

type EventStatusBadgeProps = {
  status: EventStatus;
  className?: string;
};

// Statut d'un événement (KAN-117) : « À venir », « En cours », « Terminé »,
// calculés par le back, ou « Annulé », posé à la main. Texte de 16 px, comme
// les autres badges.
export function EventStatusBadge({ status, className }: EventStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-3 py-0.5 text-base font-semibold',
        STATUS_CLASSES[status],
        className,
      )}
    >
      {EVENT_STATUS_LABELS[status]}
    </span>
  );
}
