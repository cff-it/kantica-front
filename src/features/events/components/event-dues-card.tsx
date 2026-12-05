import { ChevronRight } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';

import { formatAriary } from '@/lib/ariary';
import { getEventDuesPath, paths } from '@/lib/paths';

import {
  formatDuesPeople,
  formatOwingCount,
  formatSettledCount,
  getDuesGuestsCount,
} from '../dues';
import { useEventDues } from '../hooks/use-event-dues';
import type { EventDetail } from '../types';
import { DuesFigures } from './dues-figures';
import { DuesStateBadge } from './dues-state-badge';

const LINK_CLASS =
  '-mr-1 inline-flex min-h-11 items-center gap-1 rounded-lg px-1 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// Situation du compte connecté : dû (pour lui et ses invités), payé, reste ou
// trop-perçu à rendre, et le lien vers « Mes cotisations ». Sans dû ni
// paiement (pas inscrit), une phrase.
function OwnDues({ event }: { event: EventDetail }) {
  const dues = event.me?.dues ?? null;

  if (!dues) {
    return (
      <p className="text-base text-muted-foreground">
        Rien à payer de votre part.
      </p>
    );
  }

  const guests = getDuesGuestsCount(dues.due, event.dues_amount);

  return (
    <div className="space-y-3">
      <DuesStateBadge situation={dues} own />
      <DuesFigures
        situation={dues}
        dueDetail={guests === null ? undefined : formatDuesPeople(guests, true)}
      />
      <Link to={paths.myDues} className={LINK_CLASS}>
        Mes cotisations
        <ChevronRight aria-hidden className="size-5" />
      </Link>
    </div>
  );
}

type DuesTrackingProps = {
  uuid: string;
  listPath: string;
};

// Suivi pour qui a le droit « suivre les cotisations » : le total encaissé
// sur le total dû (« rien n'est dû » sans inscrit, ou quand les inscriptions
// payées ont été annulées), qui doit encore et qui a tout payé, ce qui est à
// rendre, puis « Suivre les cotisations » (le tableau). Les totaux viennent du
// tableau : un échec du chargement ne laisse que le lien.
function DuesTracking({ uuid, listPath }: DuesTrackingProps) {
  const query = useEventDues(uuid);
  const totals = query.data?.meta.totals;

  return (
    <div className="space-y-2">
      {totals ? (
        <>
          <p className="text-base">
            <span className="font-semibold">
              {`${formatAriary(totals.paid)} encaissés`}
            </span>
            {totals.due > 0
              ? ` sur ${formatAriary(totals.due)} dus`
              : ", rien n'est dû"}
          </p>
          <p className="text-base text-muted-foreground">
            {[
              totals.owing_count > 0
                ? `${formatOwingCount(totals.owing_count)} ${formatAriary(totals.remaining)}`
                : null,
              totals.settled_count > 0
                ? formatSettledCount(totals.settled_count)
                : null,
              totals.overpaid > 0
                ? `${formatAriary(totals.overpaid)} à rendre`
                : null,
            ]
              .filter((part) => part !== null)
              .join(' · ') || 'Aucun paiement attendu pour le moment.'}
          </p>
        </>
      ) : query.isPending ? (
        <p role="status" className="text-base text-muted-foreground">
          Chargement des cotisations…
        </p>
      ) : null}
      <Link
        to={getEventDuesPath(uuid)}
        state={{ from: listPath }}
        className={LINK_CLASS}
      >
        Suivre les cotisations
        <ChevronRight aria-hidden className="size-5" />
      </Link>
    </div>
  );
}

type EventDuesCardProps = {
  event: EventDetail;
  // Liste quittée : « Suivre les cotisations » la transmet, comme « Voir les
  // inscrits ».
  listPath: string;
};

// Bloc « Cotisation » de la fiche (KAN-120), pour tous, sur un événement qui
// en demande une : le montant par personne, la situation du compte connecté
// et, pour qui suit les cotisations, les totaux et le lien vers le tableau.
// Aucun paiement en ligne : c'est un suivi, saisi par qui encaisse.
export function EventDuesCard({ event, listPath }: EventDuesCardProps) {
  const titleId = useId();
  const ownId = useId();
  const trackingId = useId();

  if (event.dues_amount === null) {
    return null;
  }

  return (
    <section
      aria-labelledby={titleId}
      className="space-y-4 rounded-2xl border bg-card p-4 text-card-foreground lg:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 id={titleId} className="text-2xl">
          Cotisation
        </h2>
        <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-3 py-0.5 text-base font-semibold text-secondary-foreground">
          {`${formatAriary(event.dues_amount)} par personne`}
        </span>
      </div>
      <p className="text-base text-muted-foreground">
        {event.status === 'cancelled'
          ? "Événement annulé : la cotisation n'est plus due, les paiements reçus sont à rendre."
          : 'Chaque inscrit la paie pour lui et pour chacun de ses invités.'}
      </p>
      <section aria-labelledby={ownId} className="space-y-3 border-t pt-4">
        <h3 id={ownId} className="text-lg font-semibold">
          Ma cotisation
        </h3>
        <OwnDues event={event} />
      </section>
      {event.can.track_dues ? (
        <section aria-labelledby={trackingId} className="space-y-2 border-t pt-4">
          <h3 id={trackingId} className="text-lg font-semibold">
            Suivi des cotisations
          </h3>
          <DuesTracking uuid={event.uuid} listPath={listPath} />
        </section>
      ) : null}
    </section>
  );
}
