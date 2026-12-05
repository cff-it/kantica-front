import { ChevronLeft } from 'lucide-react';
import { useId } from 'react';
import { Link, useLocation } from 'react-router';

import { VoiceBadge } from '@/components/common/voice-badge';
import { Button } from '@/components/ui/button';
import { getExternalTypeLabel } from '@/features/members';
import { isForbiddenError } from '@/lib/api-errors';
import { formatChoirDay } from '@/lib/choir-time';
import { getFullName } from '@/lib/names';
import { getEventPath } from '@/lib/paths';

import { useEventSubscriptions } from '../hooks/use-event-subscriptions';
import type { EventDetail, EventSubscription } from '../types';
import {
  SUBSCRIPTION_REASON_LABELS,
  formatEventHours,
  formatGuestsCount,
  formatSubscriptionDay,
  formatSubscriptionsCount,
  getGuestName,
} from '../utils';
import { EventTypeLabel } from './event-type-label';

// Nom d'un inscrit, et son surnom entre parenthèses.
function MemberName({ member }: { member: EventSubscription['member'] }) {
  return (
    <p className="text-lg font-semibold wrap-anywhere">
      {getFullName(member) || 'Nom non renseigné'}
      {member.nick_name ? (
        <span className="font-normal text-muted-foreground">
          {` (${member.nick_name})`}
        </span>
      ) : null}
    </p>
  );
}

// Une inscription en cours : le membre et son pupitre, le motif, la date, le
// message et les invités (avec leur type).
function SubscriptionRow({ subscription }: { subscription: EventSubscription }) {
  const { member } = subscription;

  return (
    <li className="space-y-2 px-4 py-4 lg:px-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <MemberName member={member} />
        <VoiceBadge voice={member.voice_group} />
        {subscription.reason ? (
          <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-3 py-0.5 text-base font-semibold text-secondary-foreground">
            {SUBSCRIPTION_REASON_LABELS[subscription.reason]}
          </span>
        ) : null}
      </div>
      <p className="text-base text-muted-foreground">
        {`Inscription enregistrée ${formatSubscriptionDay(subscription.subscribed_at)}`}
      </p>
      {subscription.message ? (
        <p className="text-base whitespace-pre-line wrap-anywhere">
          {subscription.message}
        </p>
      ) : null}
      {subscription.guests.length > 0 ? (
        <div className="space-y-1">
          <p className="text-base font-semibold">
            {formatGuestsCount(subscription.guests.length)}
          </p>
          <ul className="space-y-0.5">
            {subscription.guests.map((guest) => (
              <li key={guest.id} className="text-base wrap-anywhere">
                {getGuestName(guest)}
                <span className="text-muted-foreground">
                  {` · ${getExternalTypeLabel(guest.type)}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  );
}

// Une inscription annulée : le membre, la date et le message d'annulation.
function CancelledRow({ subscription }: { subscription: EventSubscription }) {
  return (
    <li className="space-y-2 px-4 py-4 lg:px-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <MemberName member={subscription.member} />
        <VoiceBadge voice={subscription.member.voice_group} />
      </div>
      {subscription.cancelled_at ? (
        <p className="text-base text-muted-foreground">
          {`Annulée ${formatSubscriptionDay(subscription.cancelled_at)}`}
        </p>
      ) : null}
      {subscription.cancellation_message ? (
        <p className="text-base whitespace-pre-line wrap-anywhere">
          {subscription.cancellation_message}
        </p>
      ) : null}
    </li>
  );
}

// Les inscriptions de l'événement : en cours par nom, puis annulées (ordre du
// back). États chargement, refus (403 : ni responsable ni droit « gérer les
// événements ») et erreur avec « Réessayer ».
function SubscriptionsList({ uuid }: { uuid: string }) {
  const currentId = useId();
  const cancelledId = useId();
  const query = useEventSubscriptions(uuid);

  if (query.isError && !query.data) {
    if (isForbiddenError(query.error)) {
      return (
        <p role="alert" className="py-8 text-center text-destructive">
          Seuls le responsable de l&apos;événement et les personnes qui gèrent
          les événements voient la liste des inscrits.
        </p>
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-8 text-center"
      >
        <p className="text-destructive">
          Impossible de charger la liste des inscrits.
        </p>
        <Button
          variant="outline"
          className="h-12 rounded-xl px-5 text-base font-semibold"
          onClick={() => void query.refetch()}
        >
          Réessayer
        </Button>
      </div>
    );
  }

  if (!query.data) {
    return (
      <p role="status" className="py-8 text-center text-muted-foreground">
        Chargement des inscrits…
      </p>
    );
  }

  const { data, meta } = query.data;
  const current = data.filter((subscription) => subscription.cancelled_at === null);
  const cancelled = data.filter((subscription) => subscription.cancelled_at !== null);

  return (
    <div className="space-y-6">
      <p className="text-lg font-semibold">
        {formatSubscriptionsCount(meta.subscriptions_count)}
        {meta.guests_count > 0
          ? ` · ${formatGuestsCount(meta.guests_count)}`
          : null}
      </p>
      <section aria-labelledby={currentId} className="space-y-3">
        <h2 id={currentId} className="text-2xl">
          Inscriptions en cours
        </h2>
        {current.length > 0 ? (
          <ul className="divide-y rounded-2xl border bg-card text-card-foreground">
            {current.map((subscription) => (
              <SubscriptionRow key={subscription.id} subscription={subscription} />
            ))}
          </ul>
        ) : (
          <p className="text-base text-muted-foreground">
            Aucun inscrit pour le moment.
          </p>
        )}
      </section>
      {cancelled.length > 0 ? (
        <section aria-labelledby={cancelledId} className="space-y-3">
          <h2 id={cancelledId} className="text-2xl">
            {`Inscriptions annulées (${meta.cancelled_count})`}
          </h2>
          <ul className="divide-y rounded-2xl border bg-card text-card-foreground">
            {cancelled.map((subscription) => (
              <CancelledRow key={subscription.id} subscription={subscription} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

// Liste des inscrits d'un événement (KAN-119) : retour à la fiche, type,
// intitulé et date, puis les inscriptions. Pour le responsable et qui gère les
// événements (le back refuse les autres).
export function EventSubscriptionsView({ event }: { event: EventDetail }) {
  // La liste d'où venait la fiche (`state.from`) : rendue au retour, pour que
  // celui de la fiche y ramène, comme depuis la saisie des présences.
  const { state } = useLocation();

  return (
    <div className="space-y-6 lg:max-w-3xl">
      <header className="space-y-3">
        <Link
          to={getEventPath(event.uuid)}
          state={state}
          className="-ml-2 inline-flex min-h-11 min-w-11 items-center gap-1 rounded-lg pr-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-6 lg:size-5" />
          <span className="max-lg:sr-only">Fiche de l&apos;événement</span>
        </Link>
        <div className="space-y-2">
          <EventTypeLabel
            type={event.type}
            className="text-base text-muted-foreground"
          />
          <h1 className="text-4xl leading-tight">Inscrits</h1>
          <p className="text-lg wrap-anywhere">
            <span className="font-semibold">{event.name}</span>
            {` · ${formatChoirDay(event.date_start, true)}, ${formatEventHours(event)}`}
          </p>
        </div>
      </header>
      <SubscriptionsList uuid={event.uuid} />
    </div>
  );
}
