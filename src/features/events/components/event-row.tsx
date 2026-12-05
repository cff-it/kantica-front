import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

import { formatChoirDay } from '@/lib/choir-time';
import { getEventPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import type { EventListItem } from '../types';
import { formatEventHoursAndPlace, getListSubscriptionBadge } from '../utils';
import { EventDateBlock } from './event-date-block';
import { EventStatusBadge } from './event-status-badge';
import { EventTypeLabel } from './event-type-label';
import { MyPresenceBadge } from './my-presence-badge';
import { SubscriptionBadge } from './subscription-badge';

type EventRowProps = {
  event: EventListItem;
  // Onglet « Passés » : la présence du compte connecté, une fois saisie.
  showPresence: boolean;
  // Onglet « À venir » : « Inscrit » ou « Inscriptions ouvertes » (KAN-119).
  showSubscription: boolean;
  // Adresse de la liste (onglet, type, page), rendue par le retour de la fiche.
  from: string;
};

// Ligne de la liste des événements (KAN-118) : bloc date, intitulé, type,
// heures et lieu ; « En cours » et « Annulé » en badge (les autres statuts se
// lisent dans l'onglet), puis l'inscription du membre aux événements à venir
// (KAN-119) et sa présence aux événements passés. Toute la ligne ouvre la
// fiche, chevron décoratif.
export function EventRow({
  event,
  showPresence,
  showSubscription,
  from,
}: EventRowProps) {
  const cancelled = event.status === 'cancelled';
  const present = showPresence && !cancelled ? (event.me?.present ?? null) : null;
  const statusShown = event.status === 'ongoing' || cancelled;
  const subscription = showSubscription ? getListSubscriptionBadge(event) : null;

  return (
    <li>
      <Link
        to={getEventPath(event.uuid)}
        state={{ from }}
        className={cn(
          'flex min-h-[4.5rem] items-center gap-4 px-4 py-3 lg:px-6',
          'outline-none hover:bg-muted/50 focus-visible:ring-3',
          'focus-visible:ring-ring/50 focus-visible:ring-inset',
        )}
      >
        <EventDateBlock
          dateStart={event.date_start}
          highlighted={event.status === 'ongoing'}
          dimmed={cancelled}
        />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="sr-only">{formatChoirDay(event.date_start)}</p>
          <p
            className={cn(
              'text-xl leading-snug font-semibold wrap-anywhere',
              cancelled && 'text-muted-foreground',
            )}
          >
            {event.name}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-base text-muted-foreground">
            {/* Sous `lg`, le type a sa ligne : le « · » ne reste pas seul en
                fin de ligne quand les heures et le lieu passent dessous. */}
            <EventTypeLabel type={event.type} className="max-lg:basis-full" />
            <span aria-hidden className="max-lg:hidden">
              ·
            </span>
            <span className="min-w-0 wrap-anywhere">
              {formatEventHoursAndPlace(event)}
            </span>
          </div>
          {statusShown || subscription !== null || present !== null ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {statusShown ? <EventStatusBadge status={event.status} /> : null}
              {subscription !== null ? (
                <SubscriptionBadge kind={subscription} />
              ) : null}
              {present !== null ? <MyPresenceBadge present={present} /> : null}
            </div>
          ) : null}
        </div>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground"
        />
      </Link>
    </li>
  );
}
