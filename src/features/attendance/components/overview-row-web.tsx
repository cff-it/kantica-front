import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { getEventAttendancesPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import { findEventType } from '../event-types';
import type { OverviewRowProps } from '../types';
import { formatEventTimeAndPlace } from '../utils';
import { EventDateBlock } from './event-date-block';
import { EventTypeDot } from './event-type-dot';
import { OverviewPill } from './overview-group';

// Colonnes de la maquette web (04-Choix-evenement-presences) : Date, Événement,
// Type, Heure et lieu, Présences, puis l'action. Partagées par l'en-tête et les
// lignes pour que tout s'aligne d'un groupe à l'autre ; la somme tient à partir
// d'environ 1280 px (en dessous, `AttendanceOverviewGroups` défile).
const GRID =
  'grid grid-cols-[4.5rem_minmax(10rem,1fr)_7.5rem_12rem_8.5rem_8rem] items-center gap-x-4 px-6';

const BUTTON = 'h-11 rounded-xl px-5 text-base font-semibold';

// Titres de colonnes, une seule fois au-dessus des groupes. Décoratifs : chaque
// ligne se lit d'elle-même.
export function OverviewWebHeader() {
  return (
    <div
      aria-hidden
      className={cn(
        GRID,
        'text-xs font-bold tracking-wider text-muted-foreground uppercase',
      )}
    >
      <span>Date</span>
      <span>Événement</span>
      <span>Type</span>
      <span>Heure et lieu</span>
      <span>Présences</span>
      <span />
    </div>
  );
}

// Ligne de l'écran « Présences » dès `lg` : « Saisir » (à saisir), « Corriger »
// (déjà saisi, rouvre la saisie) ou « Ouvre le jour J » (pas encore ouvert).
export function OverviewRowWeb({ group, event }: OverviewRowProps) {
  const upcoming = group === 'upcoming';
  const path = getEventAttendancesPath(event.id);

  return (
    <li className={cn(GRID, 'py-4')}>
      <EventDateBlock
        dateStart={event.date_start}
        highlighted={group === 'to_record'}
        dimmed={upcoming}
      />
      <p
        className={cn(
          'text-lg font-semibold wrap-anywhere',
          upcoming && 'text-muted-foreground',
        )}
      >
        {event.name}
      </p>
      <p
        className={cn(
          'flex items-center gap-2 text-base',
          upcoming && 'text-muted-foreground',
        )}
      >
        <EventTypeDot
          type={event.type}
          className={upcoming ? 'opacity-60' : undefined}
        />
        {findEventType(event.type).label}
      </p>
      <p className="text-base text-muted-foreground">
        {formatEventTimeAndPlace(event)}
      </p>
      <div>
        {group === 'to_record' ? (
          <OverviewPill tone="warning">À saisir</OverviewPill>
        ) : null}
        {upcoming ? <span className="text-muted-foreground">-</span> : null}
        {group === 'recorded' ? (
          <OverviewPill tone="success">
            {event.present_count} / {event.total} présents
          </OverviewPill>
        ) : null}
      </div>
      <div className="justify-self-end">
        {group === 'to_record' ? (
          <Button asChild className={BUTTON}>
            <Link to={path}>
              Saisir
              <span className="sr-only"> les présences : {event.name}</span>
            </Link>
          </Button>
        ) : null}
        {group === 'recorded' ? (
          <Button
            asChild
            variant="outline"
            className={cn(BUTTON, 'text-link')}
          >
            <Link to={path}>
              Corriger
              <span className="sr-only"> la saisie : {event.name}</span>
            </Link>
          </Button>
        ) : null}
        {upcoming ? (
          <span className="text-base text-muted-foreground">
            Ouvre le jour J
          </span>
        ) : null}
      </div>
    </li>
  );
}
