import { Link } from 'react-router';

import { getEventAttendancesPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import { findEventType } from '../event-types';
import type { OverviewRowProps } from '../types';
import { formatEventTimeAndPlace } from '../utils';
import { EventDateBlock } from './event-date-block';
import { EventTypeDot } from './event-type-dot';
import { OverviewPill } from './overview-group';

const ROW = 'flex min-h-[4.5rem] items-center gap-4 px-4 py-3';

// Ligne de l'écran « Présences » sous `lg` (maquette mobile
// 05-Choix-evenement-presences) : bloc date, intitulé, puis pastille de couleur
// du type, heure et lieu ; à droite, « À saisir », « Le jour J » ou « 8 / 9 ».
// Toute la ligne ouvre la saisie, sauf un événement pas encore ouvert.
export function OverviewRowMobile({ group, event }: OverviewRowProps) {
  const upcoming = group === 'upcoming';
  const content = (
    <>
      <EventDateBlock
        dateStart={event.date_start}
        highlighted={group === 'to_record'}
        dimmed={upcoming}
      />
      <div className="min-w-0 flex-1 space-y-1">
        <p
          className={cn(
            'text-xl leading-snug font-semibold wrap-anywhere',
            upcoming && 'text-muted-foreground',
          )}
        >
          {event.name}
        </p>
        <p className="flex items-center gap-2 text-base text-muted-foreground">
          <EventTypeDot
            type={event.type}
            className={upcoming ? 'opacity-60' : undefined}
          />
          <span className="sr-only">{findEventType(event.type).label}, </span>
          <span className="min-w-0 wrap-anywhere">
            {formatEventTimeAndPlace(event)}
          </span>
        </p>
      </div>
      {group === 'to_record' ? (
        <OverviewPill tone="warning">À saisir</OverviewPill>
      ) : null}
      {upcoming ? (
        <>
          <span className="sr-only">Ouvre le jour J</span>
          <span
            aria-hidden
            className="shrink-0 text-base text-muted-foreground"
          >
            Le jour J
          </span>
        </>
      ) : null}
      {group === 'recorded' ? (
        <OverviewPill tone="success">
          {event.present_count} / {event.total}
          <span className="sr-only"> présents</span>
        </OverviewPill>
      ) : null}
    </>
  );

  if (upcoming) {
    return <li className={ROW}>{content}</li>;
  }

  return (
    <li>
      <Link
        to={getEventAttendancesPath(event.id)}
        className={cn(
          ROW,
          'outline-none hover:bg-muted/50 focus-visible:ring-3',
          'focus-visible:ring-ring/50 focus-visible:ring-inset',
        )}
      >
        {content}
      </Link>
    </li>
  );
}
