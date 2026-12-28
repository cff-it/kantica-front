import {
  Ban,
  CalendarDays,
  ChevronLeft,
  ClipboardCheck,
  ExternalLink,
  MapPin,
  Pencil,
  RotateCcw,
  Trash2,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { EventDocumentsCard } from '@/features/documents';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getEventAttendancesPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import { useSetEventCancellation } from '../hooks/use-set-event-cancellation';
import type { EventDetail } from '../types';
import { formatEventSchedule, getManagerName, getPlaceMapUrl } from '../utils';
import { CancelEventDialog } from './cancel-event-dialog';
import { DeleteEventDialog } from './delete-event-dialog';
import { EventDuesCard } from './event-dues-card';
import { EventFormDialog } from './event-form-dialog';
import { EventHistoryCard } from './event-history-card';
import { EventStatusBadge } from './event-status-badge';
import { EventSubscriptionCard } from './event-subscription-card';
import { EventTypeLabel } from './event-type-label';
import { MyPresenceBadge } from './my-presence-badge';

const BUTTON_CLASS =
  'h-12 w-full justify-start gap-3 rounded-xl px-4 text-base font-semibold';

type InfoRowProps = {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
};

// Une ligne de la fiche : libellé précédé de son icône, valeur en dessous.
function InfoRow({ icon: Icon, label, children }: InfoRowProps) {
  return (
    <div className="space-y-1 px-4 py-4 lg:px-6">
      <dt className="flex items-center gap-2 text-base text-muted-foreground">
        <Icon aria-hidden className="size-5 shrink-0" />
        {label}
      </dt>
      <dd className="pl-7 text-base">{children}</dd>
    </div>
  );
}

// Lieu : nom, adresse et « Voir sur la carte » (coordonnées, sinon adresse ;
// décision du cadrage), qui s'ouvre dans un nouvel onglet ou l'application
// de cartes d'un téléphone.
function PlaceValue({ place }: { place: EventDetail['place'] }) {
  if (!place) {
    return <p className="text-muted-foreground">Non précisé</p>;
  }

  const mapUrl = getPlaceMapUrl(place);

  return (
    <div className="space-y-1">
      <p className="font-semibold wrap-anywhere">{place.name}</p>
      {place.address ? (
        <p className="whitespace-pre-line text-muted-foreground wrap-anywhere">
          {place.address}
        </p>
      ) : null}
      {mapUrl ? (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-lg px-1 font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Voir sur la carte
          <ExternalLink aria-hidden className="size-4" />
          <span className="sr-only"> (nouvel onglet)</span>
        </a>
      ) : null}
    </div>
  );
}

// Informations de la fiche, pour tous les rôles : date et heures, lieu,
// responsable et, une fois les présences saisies, celle du compte connecté (un
// membre ne voit que sa propre situation). Les inscriptions ont leur bloc
// (KAN-119).
function EventInfoCard({ event }: { event: EventDetail }) {
  const schedule = formatEventSchedule(event);
  const present =
    event.status === 'cancelled' ? null : (event.me?.present ?? null);

  return (
    <section
      aria-label="Informations"
      className="rounded-2xl border bg-card text-card-foreground"
    >
      <dl className="divide-y">
        <InfoRow icon={CalendarDays} label="Date">
          <p className="font-semibold">{schedule.day}</p>
          <p className="text-muted-foreground">{schedule.hours}</p>
        </InfoRow>
        <InfoRow icon={MapPin} label="Lieu">
          <PlaceValue place={event.place} />
        </InfoRow>
        <InfoRow icon={UserRound} label="Responsable">
          {event.manager ? (
            <p className="font-semibold wrap-anywhere">
              {getManagerName(event.manager)}
            </p>
          ) : (
            <p className="text-muted-foreground">Non précisé</p>
          )}
        </InfoRow>
        {present !== null ? (
          <InfoRow icon={ClipboardCheck} label="Ma présence">
            <MyPresenceBadge present={present} />
          </InfoRow>
        ) : null}
      </dl>
    </section>
  );
}

type EventActionsProps = {
  event: EventDetail;
  listPath: string;
  className?: string;
};

// Actions de la fiche selon les droits (`can` du back) : saisir ou corriger
// les présences, modifier, annuler ou rétablir, supprimer. Un événement qui a
// des présences, des inscriptions ou des paiements ne se supprime plus : une
// phrase le dit à qui peut le modifier. « Annuler » et « Rétablir » sont le
// même bouton : le focus y reste quand l'un remplace l'autre.
function EventActions({ event, listPath, className }: EventActionsProps) {
  const titleId = useId();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const cancelFocus = useReturnFocus();
  // Suppression refusée (une présence ou une inscription arrivée entre-temps) :
  // « Supprimer » disparaît avec la fiche relue, le focus va à la phrase qui
  // dit pourquoi.
  const deleteFallbackRef = useRef<HTMLParagraphElement>(null);
  const deleteFocus = useReturnFocus(deleteFallbackRef);
  const restore = useSetEventCancellation();
  const cancelled = event.status === 'cancelled';

  const restoreEvent = () => {
    restore.mutate(
      { uuid: event.uuid, cancelled: false },
      {
        onSuccess: () => toast.success('Événement rétabli.'),
        onError: (error) => {
          if (isNotFoundError(error)) {
            toast.error("Cet événement n'existe plus.");
          } else if (isForbiddenError(error)) {
            toast.error("Vous n'avez pas le droit de gérer les événements.");
          } else {
            toast.error("Impossible de rétablir l'événement. Réessayez.");
          }
        },
      },
    );
  };

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'space-y-4 rounded-2xl border bg-card p-4 text-card-foreground lg:p-6',
        className,
      )}
    >
      <h2 id={titleId} className="text-2xl">
        Actions
      </h2>
      <div className="flex flex-col gap-3">
        {event.can.record_attendances ? (
          <Button asChild className={BUTTON_CLASS}>
            <Link
              to={getEventAttendancesPath(event.uuid)}
              state={{ from: listPath }}
            >
              <ClipboardCheck aria-hidden className="size-5" />
              {event.attendances_recorded
                ? 'Corriger les présences'
                : 'Saisir les présences'}
            </Link>
          </Button>
        ) : null}
        {event.can.update ? (
          <EventFormDialog
            event={event}
            trigger={
              <Button variant="outline" className={BUTTON_CLASS}>
                <Pencil aria-hidden className="size-5" />
                Modifier
              </Button>
            }
          />
        ) : null}
        {event.can.cancel ? (
          <Button
            variant="outline"
            // `aria-disabled` et non `disabled` pendant le rétablissement : un
            // bouton désactivé perd le focus, qui tomberait sur la page.
            aria-disabled={restore.isPending || undefined}
            aria-busy={restore.isPending || undefined}
            onClick={(clickEvent) => {
              if (restore.isPending) {
                return;
              }

              if (cancelled) {
                restoreEvent();
              } else {
                cancelFocus.remember(clickEvent.currentTarget);
                setCancelOpen(true);
              }
            }}
            className={cn(BUTTON_CLASS, restore.isPending && 'opacity-60')}
          >
            {cancelled ? (
              <RotateCcw aria-hidden className="size-5" />
            ) : (
              <Ban aria-hidden className="size-5" />
            )}
            {cancelled ? "Rétablir l'événement" : "Annuler l'événement"}
          </Button>
        ) : null}
        {event.can.delete ? (
          <Button
            variant="outline"
            onClick={(clickEvent) => {
              deleteFocus.remember(clickEvent.currentTarget);
              setDeleteOpen(true);
            }}
            className={cn(BUTTON_CLASS, 'text-destructive hover:text-destructive')}
          >
            <Trash2 aria-hidden className="size-5" />
            Supprimer
          </Button>
        ) : null}
      </div>
      {event.can.update && !event.can.delete ? (
        <p
          ref={deleteFallbackRef}
          tabIndex={-1}
          className="text-base text-muted-foreground"
        >
          {cancelled
            ? 'Des présences, des inscriptions ou des paiements y sont liés : il ne peut plus être supprimé.'
            : 'Des présences, des inscriptions ou des paiements y sont liés : il ne peut plus être supprimé, seulement annulé.'}
        </p>
      ) : null}
      <CancelEventDialog
        event={event}
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        onCloseAutoFocus={cancelFocus.onCloseAutoFocus}
      />
      <DeleteEventDialog
        event={event}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        listPath={listPath}
        onCloseAutoFocus={deleteFocus.onCloseAutoFocus}
      />
    </section>
  );
}

type EventDetailViewProps = {
  event: EventDetail;
  // Liste où mène le retour (onglet, type et page quittés).
  listPath: string;
};

// Fiche d'un événement (KAN-118), pour tous les rôles : retour à la liste,
// type, intitulé et statut, puis les informations, les inscriptions (KAN-119),
// la cotisation (KAN-120) et, à droite dès `lg`, les actions que les droits du
// compte ouvrent (aucune pour un membre). L'historique des modifications
// (KAN-123, responsable et « gérer les événements ») vient en dernier : sous
// les actions en dessous de `lg`, sous la colonne de gauche dès `lg` (les
// actions y occupent ses deux rangées, pour qu'il suive les blocs de gauche
// sans attendre le bas des actions).
export function EventDetailView({ event, listPath }: EventDetailViewProps) {
  const { can } = event;
  const hasActions =
    can.record_attendances || can.update || can.cancel || can.delete;

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Link
          to={listPath}
          className="-ml-2 inline-flex min-h-11 min-w-11 items-center gap-1 rounded-lg pr-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-6 lg:size-5" />
          <span className="max-lg:sr-only">Événements</span>
        </Link>
        <div className="space-y-2">
          <EventTypeLabel
            type={event.type}
            className="text-base text-muted-foreground"
          />
          <h1 className="text-4xl leading-tight wrap-anywhere">{event.name}</h1>
          <EventStatusBadge status={event.status} />
        </div>
      </header>
      <div
        className={cn(
          'grid gap-6',
          hasActions
            ? 'lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start'
            : 'lg:max-w-3xl',
        )}
      >
        <div className="space-y-6">
          <EventInfoCard event={event} />
          <EventDocumentsCard event={event} />
          <EventSubscriptionCard event={event} listPath={listPath} />
          <EventDuesCard event={event} listPath={listPath} />
        </div>
        {hasActions ? (
          <EventActions
            event={event}
            listPath={listPath}
            className={can.view_history ? 'lg:row-span-2' : undefined}
          />
        ) : null}
        {can.view_history ? (
          <EventHistoryCard uuid={event.uuid} />
        ) : null}
      </div>
    </div>
  );
}
