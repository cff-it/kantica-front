import { CalendarX2, ChevronRight, Pencil, UserRoundCheck } from 'lucide-react';
import { useId, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { getEventSubscriptionsPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import type { EventDetail, OwnSubscription, SubscriptionsStatus } from '../types';
import {
  SUBSCRIPTION_REASON_LABELS,
  formatGuestsCount,
  formatSubscriptionDay,
  formatSubscriptionsCount,
  getGuestName,
  getSubscriptionsState,
  getActiveSubscription,
} from '../utils';
import { CancelSubscriptionDialog } from './cancel-subscription-dialog';
import { SubscriptionFormDialog } from './subscription-form-dialog';

const BUTTON_CLASS =
  'h-12 w-full justify-start gap-3 rounded-xl px-4 text-base font-semibold sm:w-auto';

const STATE_CLASSES: Record<SubscriptionsStatus, string> = {
  open: 'bg-success-soft text-success-soft-foreground',
  planned: 'bg-secondary text-secondary-foreground',
  closed: 'bg-muted text-muted-foreground',
  none: 'bg-muted text-muted-foreground',
};

// Ce que le compte connecté a mis dans son inscription : motif, message et
// invités (rien n'est affiché pour un champ vide).
function OwnSubscriptionDetails({
  subscription,
}: {
  subscription: OwnSubscription;
}) {
  const rows = [
    subscription.reason
      ? { label: 'Motif', value: SUBSCRIPTION_REASON_LABELS[subscription.reason] }
      : null,
    subscription.message ? { label: 'Message', value: subscription.message } : null,
    subscription.guests.length > 0
      ? {
          label: 'Invités',
          value: subscription.guests.map(getGuestName).join(', '),
        }
      : null,
  ].filter((row) => row !== null);

  if (rows.length === 0) {
    return null;
  }

  return (
    <dl className="space-y-2">
      {rows.map((row) => (
        <div key={row.label}>
          <dt className="text-sm text-muted-foreground">{row.label}</dt>
          <dd className="text-base whitespace-pre-line wrap-anywhere">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Bloc « Inscriptions » de la fiche (KAN-119), pour tous : l'état des
// inscriptions (ouvertes jusqu'à la clôture, pas encore ouvertes, closes), le
// nombre d'inscrits et d'invités, « Voir les inscrits » pour le responsable et
// qui gère les événements, puis l'inscription du compte connecté : « S'inscrire »,
// ou son inscription avec « Modifier mon inscription » et « Annuler mon
// inscription », ou « Me réinscrire » après une annulation. Absent d'un
// événement qui ne prend pas d'inscriptions et n'en a aucune.
type EventSubscriptionCardProps = {
  event: EventDetail;
  // Liste quittée : « Voir les inscrits » la transmet, pour que le retour de
  // la liste des inscrits puis celui de la fiche y ramènent.
  listPath: string;
};

export function EventSubscriptionCard({
  event,
  listPath,
}: EventSubscriptionCardProps) {
  const titleId = useId();
  const [formOpen, setFormOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  // Le bouton qui a ouvert une fenêtre disparaît souvent avec la fiche
  // renvoyée (« S'inscrire » devient « Modifier mon inscription ») : le focus
  // va alors à la phrase qui dit où en est l'inscription, ou, sans elle
  // (inscriptions fermées entre-temps), au titre du bloc.
  const statusRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const fallbackRef = useMemo(
    () => ({
      get current(): HTMLElement | null {
        return statusRef.current ?? titleRef.current;
      },
    }),
    [],
  );
  const formFocus = useReturnFocus(fallbackRef);
  const cancelFocus = useReturnFocus(fallbackRef);
  const subscription = event.me?.subscription ?? null;
  const active = getActiveSubscription(subscription);
  const state = getSubscriptionsState(event);
  const shown =
    event.subscriptions_enabled ||
    event.subscriptions_count > 0 ||
    subscription !== null;

  if (!shown) {
    return null;
  }

  const openForm = (clickEvent: MouseEvent<HTMLButtonElement>) => {
    formFocus.remember(clickEvent.currentTarget);
    setFormOpen(true);
  };

  const status = active
    ? `Inscription enregistrée ${formatSubscriptionDay(active.subscribed_at)}.`
    : subscription?.cancelled_at
      ? `Inscription annulée ${formatSubscriptionDay(subscription.cancelled_at)}.`
      : event.can.subscribe
        ? "Aucune inscription de votre part pour l'instant."
        : null;

  return (
    <section
      aria-labelledby={titleId}
      className="space-y-4 rounded-2xl border bg-card p-4 text-card-foreground lg:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2
          ref={titleRef}
          id={titleId}
          tabIndex={-1}
          className="text-2xl outline-none"
        >
          Inscriptions
        </h2>
        <span
          className={cn(
            'inline-flex shrink-0 items-center rounded-full px-3 py-0.5 text-base font-semibold',
            STATE_CLASSES[event.subscriptions_status],
          )}
        >
          {state.label}
        </span>
      </div>
      {state.detail ? (
        <p className="text-base text-muted-foreground">{state.detail}</p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-base font-semibold">
          {formatSubscriptionsCount(event.subscriptions_count)}
          {event.guests_count > 0
            ? ` · ${formatGuestsCount(event.guests_count)}`
            : null}
        </p>
        {event.can.view_subscriptions ? (
          <Link
            to={getEventSubscriptionsPath(event.uuid)}
            state={{ from: listPath }}
            className="-mr-1 inline-flex min-h-11 items-center gap-1 rounded-lg px-1 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Voir les inscrits
            <ChevronRight aria-hidden className="size-5" />
          </Link>
        ) : null}
      </div>
      {status || subscription ? (
        <div className="space-y-3 border-t pt-4">
          <h3 className="text-lg font-semibold">Mon inscription</h3>
          {status ? (
            <p
              ref={statusRef}
              tabIndex={-1}
              className="text-base outline-none"
            >
              {status}
            </p>
          ) : null}
          {active ? <OwnSubscriptionDetails subscription={active} /> : null}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {event.can.subscribe ? (
              <Button
                variant={active ? 'outline' : 'default'}
                onClick={openForm}
                className={BUTTON_CLASS}
              >
                {active ? (
                  <Pencil aria-hidden className="size-5" />
                ) : (
                  <UserRoundCheck aria-hidden className="size-5" />
                )}
                {active
                  ? 'Modifier mon inscription'
                  : subscription
                    ? 'Me réinscrire'
                    : "S'inscrire"}
              </Button>
            ) : null}
            {event.can.cancel_subscription ? (
              <Button
                variant="outline"
                onClick={(clickEvent) => {
                  cancelFocus.remember(clickEvent.currentTarget);
                  setCancelOpen(true);
                }}
                className={cn(BUTTON_CLASS, 'text-destructive hover:text-destructive')}
              >
                <CalendarX2 aria-hidden className="size-5" />
                Annuler mon inscription
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
      <SubscriptionFormDialog
        event={event}
        open={formOpen}
        onOpenChange={setFormOpen}
        onCloseAutoFocus={formFocus.onCloseAutoFocus}
      />
      <CancelSubscriptionDialog
        event={event}
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        onCloseAutoFocus={cancelFocus.onCloseAutoFocus}
      />
    </section>
  );
}
