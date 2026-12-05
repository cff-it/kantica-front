import { Link } from 'react-router';

import { formatAriary } from '@/lib/ariary';
import { formatChoirDay } from '@/lib/choir-time';
import { getEventPath } from '@/lib/paths';

import { formatDuesPeople, formatPaidOn, getDuesGuestsCount } from '../dues';
import type { MyDuesItem } from '../types';
import { DuesFigures } from './dues-figures';
import { DuesStateBadge } from './dues-state-badge';
import { EventStatusBadge } from './event-status-badge';
import { EventTypeLabel } from './event-type-label';

// Une cotisation du compte connecté : l'événement (lien vers sa fiche), sa
// date, le montant par personne, la situation et les paiements reçus.
function MyDuesRow({ item }: { item: MyDuesItem }) {
  const { event } = item;
  const guests = getDuesGuestsCount(item.due, item.dues_amount);

  return (
    <li className="space-y-3 px-4 py-4 lg:px-6">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0 space-y-1">
          <EventTypeLabel
            type={event.type}
            className="text-base text-muted-foreground"
          />
          <Link
            to={getEventPath(event.uuid)}
            className="-ml-1 inline-flex min-h-11 items-center rounded-lg px-1 text-lg font-semibold text-link outline-none wrap-anywhere focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {event.name}
          </Link>
          <p className="text-base text-muted-foreground">
            {formatChoirDay(event.date_start, true)}
            {item.dues_amount !== null
              ? ` · ${formatAriary(item.dues_amount)} par personne`
              : null}
          </p>
          {event.status === 'cancelled' ? (
            <EventStatusBadge status={event.status} />
          ) : null}
        </div>
        <DuesStateBadge situation={item} own />
      </div>
      <DuesFigures
        situation={item}
        dueDetail={guests === null ? undefined : formatDuesPeople(guests, true)}
      />
      {item.payments.length > 0 ? (
        <div className="space-y-1">
          <p className="text-base font-semibold">Paiements reçus</p>
          <ul className="space-y-0.5">
            {item.payments.map((payment) => (
              <li key={payment.id} className="text-base tabular-nums">
                {formatAriary(payment.amount)}
                <span className="text-muted-foreground">
                  {` · ${formatPaidOn(payment.paid_on)}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  );
}

// Liste de « Mes cotisations » (KAN-120), de l'événement le plus récent au
// plus ancien.
export function MyDuesList({ items }: { items: MyDuesItem[] }) {
  return (
    <ul className="divide-y rounded-2xl border bg-card text-card-foreground">
      {items.map((item) => (
        <MyDuesRow key={item.event.id} item={item} />
      ))}
    </ul>
  );
}
