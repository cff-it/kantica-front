import { ChevronLeft } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { Button } from '@/components/ui/button';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { isForbiddenError } from '@/lib/api-errors';
import { formatAriary } from '@/lib/ariary';
import { formatChoirDay } from '@/lib/choir-time';
import { getEventPath } from '@/lib/paths';

import { getDuesRowId } from '../dues';
import { useEventDues } from '../hooks/use-event-dues';
import type { EventDetail, EventDuesRow } from '../types';
import { formatEventHours } from '../utils';
import { DuesList } from './dues-list';
import { DuesPaymentsDialog } from './dues-payments-dialog';
import { DuesSummary } from './dues-summary';
import { EventTypeLabel } from './event-type-label';
import { RecordDuesPaymentDialog } from './record-dues-payment-dialog';

// Fenêtre ouverte sur une ligne : la ligne affichée, relue dans le tableau à
// chaque rendu tant que la fenêtre est ouverte, et gardée telle quelle pendant
// l'animation de sortie.
type RowDialog = { open: boolean; row: EventDuesRow | null };

const CLOSED: RowDialog = { open: false, row: null };

// Ligne à jour d'une personne dans le tableau relu (un paiement enregistré ou
// annulé la change), ou la ligne gardée si elle a disparu ou si la fenêtre se
// ferme.
function getShownRow(dialog: RowDialog, rows: EventDuesRow[]): EventDuesRow | null {
  const memberId = dialog.row?.member.id;

  if (!dialog.open || memberId === undefined) {
    return dialog.row;
  }

  return rows.find((row) => row.member.id === memberId) ?? dialog.row;
}

// Tableau des cotisations d'un événement : totaux, inscriptions en cours, puis
// inscriptions annulées qui ont des paiements, et les deux fenêtres
// (enregistrer un paiement, paiements d'une personne). États chargement,
// refus (403) et erreur avec « Réessayer » ; un événement sans cotisation le
// dit.
function EventDuesContent({ event }: { event: EventDetail }) {
  const currentId = useId();
  const cancelledId = useId();
  const query = useEventDues(event.uuid);
  const rows = query.data?.data ?? [];
  const [recordDialog, setRecordDialog] = useState<RowDialog>(CLOSED);
  const [paymentsDialog, setPaymentsDialog] = useState<RowDialog>(CLOSED);
  // Le bouton qui a ouvert une fenêtre disparaît quand la personne a tout
  // payé (« Enregistrer un paiement ») : le focus va alors à sa ligne.
  const recordFallbackRef = useMemo(
    () => ({
      get current(): HTMLElement | null {
        const memberId = recordDialog.row?.member.id;

        return memberId === undefined
          ? null
          : document.getElementById(getDuesRowId(memberId));
      },
    }),
    [recordDialog.row],
  );
  const recordFocus = useReturnFocus(recordFallbackRef);
  const paymentsFocus = useReturnFocus();
  const recordRow = getShownRow(recordDialog, rows);
  const paymentsRow = getShownRow(paymentsDialog, rows);
  const eventCancelled = event.status === 'cancelled';

  if (query.isError && !query.data) {
    if (isForbiddenError(query.error)) {
      return (
        <p role="alert" className="py-8 text-center text-destructive">
          Seules les personnes qui suivent les cotisations voient ce tableau.
        </p>
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-8 text-center"
      >
        <p className="text-destructive">
          Impossible de charger les cotisations.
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
        Chargement des cotisations…
      </p>
    );
  }

  const { meta } = query.data;

  if (meta.dues_amount === null) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        Cet événement ne demande pas de cotisation.
      </p>
    );
  }

  const current = rows.filter((row) => row.subscription.cancelled_at === null);
  const cancelled = rows.filter((row) => row.subscription.cancelled_at !== null);

  const openRecord = (row: EventDuesRow, opener: HTMLElement) => {
    recordFocus.remember(opener);
    setRecordDialog({ open: true, row });
  };

  const openPayments = (row: EventDuesRow, opener: HTMLElement) => {
    paymentsFocus.remember(opener);
    setPaymentsDialog({ open: true, row });
  };

  const listProps = {
    eventCancelled,
    onRecord: openRecord,
    onShowPayments: openPayments,
  };

  return (
    <div className="space-y-6">
      {eventCancelled ? (
        <p className="rounded-2xl border border-destructive/40 px-4 py-3 text-base">
          Événement annulé : il ne prend plus de paiement, et ce qui a été payé
          est à rendre.
        </p>
      ) : null}
      {rows.length > 0 ? <DuesSummary totals={meta.totals} /> : null}
      <section aria-labelledby={currentId} className="space-y-3">
        <h2 id={currentId} className="text-2xl">
          Inscriptions en cours
        </h2>
        {current.length > 0 ? (
          <DuesList rows={current} {...listProps} />
        ) : (
          <p className="text-base text-muted-foreground">
            Aucun inscrit pour le moment.
          </p>
        )}
      </section>
      {cancelled.length > 0 ? (
        <section aria-labelledby={cancelledId} className="space-y-3">
          <h2 id={cancelledId} className="text-2xl">
            Inscriptions annulées
          </h2>
          <p className="text-base text-muted-foreground">
            Elles ne doivent plus rien ; ce qu&apos;elles ont payé est à rendre.
          </p>
          <DuesList rows={cancelled} {...listProps} />
        </section>
      ) : null}
      <RecordDuesPaymentDialog
        uuid={event.uuid}
        row={recordRow}
        eventCancelled={eventCancelled}
        open={recordDialog.open}
        onOpenChange={(open) => setRecordDialog((dialog) => ({ ...dialog, open }))}
        onCloseAutoFocus={recordFocus.onCloseAutoFocus}
      />
      <DuesPaymentsDialog
        uuid={event.uuid}
        row={paymentsRow}
        open={paymentsDialog.open}
        onOpenChange={(open) =>
          setPaymentsDialog((dialog) => ({ ...dialog, open }))
        }
        onCloseAutoFocus={paymentsFocus.onCloseAutoFocus}
      />
    </div>
  );
}

// Tableau des cotisations d'un événement (KAN-120) : retour à la fiche, type,
// intitulé, date et montant par personne, puis le suivi. Pour qui a le droit
// « suivre les cotisations » (garde du routeur ; le back refuse les autres).
export function EventDuesView({ event }: { event: EventDetail }) {
  // La liste d'où venait la fiche (`state.from`) : rendue au retour, pour que
  // celui de la fiche y ramène, comme depuis la liste des inscrits.
  const { state } = useLocation();

  return (
    <div className="space-y-6 lg:max-w-5xl">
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
          <h1 className="text-4xl leading-tight">Cotisations</h1>
          <p className="text-lg wrap-anywhere">
            <span className="font-semibold">{event.name}</span>
            {` · ${formatChoirDay(event.date_start, true)}, ${formatEventHours(event)}`}
          </p>
          {event.dues_amount !== null ? (
            <p className="text-base text-muted-foreground">
              {`${formatAriary(event.dues_amount)} par personne : chaque inscrit la paie pour lui et pour chacun de ses invités.`}
            </p>
          ) : null}
        </div>
      </header>
      <EventDuesContent event={event} />
    </div>
  );
}
