import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

import { formatChoirDay } from '@/lib/choir-time';
import { getEventAttendancesPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import type { EventToRecord } from '../types';
import { formatEventHoursAndPlace } from '../utils';
import { EventDateBlock } from './event-date-block';
import { EventTypeLabel } from './event-type-label';

// Ligne de l'onglet « À saisir » (KAN-118, droit « saisir les présences ») :
// un événement passé ou du jour dont les présences n'ont pas été saisies. Toute
// la ligne ouvre la saisie (KAN-12).
export function ToRecordRow({ event }: { event: EventToRecord }) {
  return (
    <li>
      <Link
        to={getEventAttendancesPath(event.uuid)}
        className={cn(
          'flex min-h-[4.5rem] items-center gap-4 px-4 py-3 lg:px-6',
          'outline-none hover:bg-muted/50 focus-visible:ring-3',
          'focus-visible:ring-ring/50 focus-visible:ring-inset',
        )}
      >
        <EventDateBlock dateStart={event.date_start} highlighted />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="sr-only">{formatChoirDay(event.date_start)}</p>
          <p className="text-xl leading-snug font-semibold wrap-anywhere">
            {event.name}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-base text-muted-foreground">
            <EventTypeLabel type={event.type} />
            <span aria-hidden>·</span>
            <span className="min-w-0 wrap-anywhere">
              {formatEventHoursAndPlace({ ...event, date_end: null })}
            </span>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-warning px-3 py-1 text-base font-semibold text-warning-foreground">
          À saisir
        </span>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground max-sm:hidden"
        />
      </Link>
    </li>
  );
}
