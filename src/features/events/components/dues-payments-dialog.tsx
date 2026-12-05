import { Ban } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { formatAriary } from '@/lib/ariary';
import { getFullName } from '@/lib/names';
import { cn } from '@/lib/utils';

import { formatDuesPeople, formatPaidOn } from '../dues';
import { useCancelDuesPayment } from '../hooks/use-cancel-dues-payment';
import type { DuesPayment, DuesPerson, EventDuesRow } from '../types';
import { formatSubscriptionDay, getManagerName } from '../utils';
import { DuesFigures } from './dues-figures';

// Qui a fait quoi, et quand : « Saisi le samedi 5 décembre par Tojo Randria ».
// Un compte supprimé depuis n'est pas nommé.
function formatTrace(verb: string, at: string, by: DuesPerson | null): string {
  const author = by ? ` par ${getManagerName(by)}` : '';

  return `${verb} ${formatSubscriptionDay(at)}${author}`;
}

function getPaymentElementId(paymentId: number): string {
  return `dues-payment-${paymentId}`;
}

function getCancelButtonId(paymentId: number): string {
  return `dues-payment-${paymentId}-cancel`;
}

type PaymentItemProps = {
  payment: DuesPayment;
  onCancel: (payment: DuesPayment) => void;
};

// Un paiement : montant et jour, commentaire, qui l'a saisi ; un paiement
// annulé reste, barré, avec son annulation. L'élément prend le focus après une
// annulation (son bouton « Annuler » a disparu).
function PaymentItem({ payment, onCancel }: PaymentItemProps) {
  const cancelled = payment.cancelled_at !== null;

  return (
    <li
      id={getPaymentElementId(payment.id)}
      tabIndex={-1}
      className="space-y-1 px-4 py-3 outline-none focus-visible:bg-muted/50"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-base">
          <span
            className={cn(
              'text-lg font-semibold tabular-nums',
              cancelled && 'text-muted-foreground line-through',
            )}
          >
            {formatAriary(payment.amount)}
          </span>
          <span className="text-muted-foreground">
            {` · ${formatPaidOn(payment.paid_on)}`}
          </span>
        </p>
        {cancelled ? (
          <span className="inline-flex shrink-0 items-center rounded-full bg-muted px-3 py-0.5 text-base font-semibold text-muted-foreground">
            Annulé
          </span>
        ) : (
          <Button
            id={getCancelButtonId(payment.id)}
            variant="outline"
            onClick={() => onCancel(payment)}
            className="h-11 gap-2 rounded-xl px-3 text-base font-semibold text-destructive hover:text-destructive"
          >
            <Ban aria-hidden className="size-5" />
            Annuler
            <span className="sr-only">
              {` le paiement de ${formatAriary(payment.amount)} du ${formatPaidOn(payment.paid_on)}`}
            </span>
          </Button>
        )}
      </div>
      {payment.comment ? (
        <p className="text-base whitespace-pre-line wrap-anywhere">
          {payment.comment}
        </p>
      ) : null}
      <p className="text-base text-muted-foreground">
        {formatTrace('Saisi', payment.recorded_at, payment.recorded_by)}
      </p>
      {payment.cancelled_at ? (
        <p className="text-base text-muted-foreground">
          {formatTrace('Annulé', payment.cancelled_at, payment.cancelled_by)}
        </p>
      ) : null}
    </li>
  );
}

type CancelConfirmationProps = {
  payment: DuesPayment;
  name: string;
  pending: boolean;
  onKeep: () => void;
  onConfirm: () => void;
};

// Confirmation de l'annulation, dans la même fenêtre, à la place de la liste.
function CancelConfirmation({
  payment,
  name,
  pending,
  onKeep,
  onConfirm,
}: CancelConfirmationProps) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-base wrap-anywhere">
        {`${formatAriary(payment.amount)} du ${formatPaidOn(payment.paid_on)}, pour ${name}. Le paiement restera dans l'historique, barré, et ne comptera plus dans le payé.`}
      </p>
      <DialogFooter className="gap-3 sm:items-center">
        <ActionButton
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={onKeep}
          className="text-muted-foreground sm:w-auto"
        >
          Garder le paiement
        </ActionButton>
        <ActionButton
          type="button"
          loading={pending}
          onClick={onConfirm}
          className="gap-2.5 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
        >
          <Ban aria-hidden className="size-5" />
          Annuler le paiement
        </ActionButton>
      </DialogFooter>
    </div>
  );
}

type DuesPaymentsDialogProps = {
  uuid: string;
  // Ligne de la personne, relue dans le tableau ; gardée pendant l'animation
  // de sortie.
  row: EventDuesRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// « Paiements » d'une personne (KAN-120) : sa situation, puis tous ses
// paiements, du plus ancien au plus récent, annulés compris. « Annuler » un
// paiement demande confirmation dans la même fenêtre (aucune boîte du
// navigateur) ; le paiement reste, barré, et ne compte plus. Pendant l'envoi,
// la fenêtre ne se ferme pas.
export function DuesPaymentsDialog({
  uuid,
  row,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DuesPaymentsDialogProps) {
  const cancellation = useCancelDuesPayment();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [confirming, setConfirming] = useState<DuesPayment | null>(null);
  // Demandes de focus, servies après le rendu : le titre quand la
  // confirmation remplace la liste (le bouton cliqué disparaît), puis, au
  // retour de la liste, le paiement annulé ou le bouton « Annuler » du
  // paiement gardé (`null` : le titre).
  const focusTargetRef = useRef<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const [shownOpen, setShownOpen] = useState(open);

  // Chaque ouverture commence par la liste. Remis à l'ouverture et non à la
  // fermeture : la confirmation reste affichée pendant l'animation de sortie.
  if (shownOpen !== open) {
    setShownOpen(open);

    if (open) {
      setConfirming(null);
    }
  }

  useEffect(() => {
    if (focusRequest === 0) {
      return;
    }

    const target = focusTargetRef.current;

    (target === null
      ? titleRef.current
      : document.getElementById(target)
    )?.focus();
  }, [focusRequest]);

  const requestFocus = (target: string | null) => {
    focusTargetRef.current = target;
    setFocusRequest((count) => count + 1);
  };

  const name = row ? getFullName(row.member) || 'Nom non renseigné' : '';

  const startCancel = (payment: DuesPayment) => {
    setConfirming(payment);
    requestFocus(null);
  };

  const keep = () => {
    requestFocus(confirming ? getCancelButtonId(confirming.id) : null);
    setConfirming(null);
  };

  const confirm = () => {
    if (!confirming) {
      return;
    }

    const payment = confirming;

    cancellation.mutate(
      { uuid, paymentId: payment.id },
      {
        onSuccess: () => {
          toast.success('Paiement annulé.');
          requestFocus(getPaymentElementId(payment.id));
          setConfirming(null);
        },
        // 404 : paiement ou événement disparus, le tableau relu le montre.
        // 403 : un nouvel essai échouerait pareil, la fenêtre se ferme.
        onError: (error) => {
          if (isNotFoundError(error)) {
            toast.error("Ce paiement n'existe plus.");
            requestFocus(null);
            setConfirming(null);

            return;
          }

          if (isForbiddenError(error)) {
            toast.error("Vous n'avez pas le droit de suivre les cotisations.");
            onOpenChange(false);

            return;
          }

          toast.error("Impossible d'annuler le paiement. Réessayez.");
        },
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !cancellation.isPending) {
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={cancellation.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
        // Le titre prend le focus à l'ouverture, plutôt que le premier
        // « Annuler » de la liste.
        onOpenAutoFocus={(openEvent) => {
          openEvent.preventDefault();
          titleRef.current?.focus();
        }}
        onEscapeKeyDown={(escapeEvent) => {
          if (confirming && !cancellation.isPending) {
            escapeEvent.preventDefault();
            keep();
          }
        }}
        className="max-h-[92dvh] overflow-y-auto md:max-w-xl"
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle
            ref={titleRef}
            tabIndex={-1}
            className="text-2xl font-semibold outline-none wrap-anywhere md:text-3xl"
          >
            {confirming ? 'Annuler ce paiement ?' : `Paiements de ${name}`}
          </DialogTitle>
          <DialogDescription className="text-base">
            {confirming
              ? 'Un paiement annulé ne se rétablit pas : saisissez-le de nouveau au besoin.'
              : 'Un paiement erroné est annulé, jamais effacé : il reste ici, barré.'}
          </DialogDescription>
        </DialogHeader>
        {row && confirming ? (
          <CancelConfirmation
            payment={confirming}
            name={name}
            pending={cancellation.isPending}
            onKeep={keep}
            onConfirm={confirm}
          />
        ) : null}
        {row && !confirming ? (
          <div className="flex flex-col gap-6">
            <DuesFigures
              situation={row}
              dueDetail={formatDuesPeople(row.subscription.guests_count)}
            />
            {row.payments.length > 0 ? (
              <ul className="divide-y rounded-2xl border">
                {row.payments.map((payment) => (
                  <PaymentItem
                    key={payment.id}
                    payment={payment}
                    onCancel={startCancel}
                  />
                ))}
              </ul>
            ) : (
              <p className="text-base text-muted-foreground">
                Aucun paiement enregistré.
              </p>
            )}
            <DialogFooter>
              <DialogClose asChild>
                <ActionButton
                  type="button"
                  variant="outline"
                  className="sm:w-auto"
                >
                  Fermer
                </ActionButton>
              </DialogClose>
            </DialogFooter>
          </div>
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}
