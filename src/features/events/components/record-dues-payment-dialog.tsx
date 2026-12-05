import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { useForm, useWatch, type Control } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { FormTextarea } from '@/components/common/form-textarea';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { formatAriary, parseAriary } from '@/lib/ariary';
import { toChoirDateInput } from '@/lib/choir-time';
import { applyShownServerErrors } from '@/lib/form-errors';
import { getFullName } from '@/lib/names';

import {
  formatDuesPeople,
  getDuesPaymentClosedReason,
  getDuesPaymentDefaults,
  toDuesPaymentInput,
} from '../dues';
import { NATIVE_PICKER_CLASS } from '../form-styles';
import { useRecordDuesPayment } from '../hooks/use-record-dues-payment';
import {
  DUES_COMMENT_MAX,
  createDuesPaymentSchema,
  type DuesPaymentFormInput,
  type DuesPaymentFormValues,
} from '../schemas';
import type { EventDuesRow } from '../types';

// Champs du back que la fenêtre montre ; `member_id` (inscription annulée
// entre-temps) et `dues` (cotisation retirée, événement annulé) partent en
// notification.
const SHOWN_FIELDS = new Set(['amount', 'paid_on', 'comment']);

// Aide du montant : le reste à payer, puis ce que le montant saisi laisse
// (« 15 000 Ar : il restera 5 000 Ar à payer. »), pour vérifier la saisie.
function AmountHint({
  control,
  remaining,
}: {
  control: Control<DuesPaymentFormInput, unknown, DuesPaymentFormValues>;
  remaining: number;
}) {
  const amount = parseAriary(useWatch({ control, name: 'amount' }));
  const text =
    amount === null || amount < 1 || amount > remaining
      ? `Reste à payer : ${formatAriary(remaining)}.`
      : amount === remaining
        ? `${formatAriary(amount)} : tout sera payé.`
        : `${formatAriary(amount)} : il restera ${formatAriary(remaining - amount)} à payer.`;

  return <p className="text-sm text-muted-foreground">{text}</p>;
}

type RecordDuesPaymentFormProps = {
  uuid: string;
  row: EventDuesRow;
  record: ReturnType<typeof useRecordDuesPayment>;
  onClose: () => void;
};

function RecordDuesPaymentForm({
  uuid,
  row,
  record,
  onClose,
}: RecordDuesPaymentFormProps) {
  // Le reste à payer suit le tableau relu (un autre paiement saisi
  // entre-temps) : le plafond du montant aussi.
  const schema = useMemo(
    () => createDuesPaymentSchema(row.remaining),
    [row.remaining],
  );
  const form = useForm<
    DuesPaymentFormInput,
    unknown,
    DuesPaymentFormValues
  >({
    resolver: zodResolver(schema),
    defaultValues: getDuesPaymentDefaults(row.remaining),
  });
  const { errors } = form.formState;

  const onSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.stopPropagation();

    void form.handleSubmit((values) =>
      record.mutate(
        { uuid, input: toDuesPaymentInput(row.member.id, values) },
        {
          onSuccess: () => {
            toast.success('Paiement enregistré.');
            onClose();
          },
          // 422 : sous les champs (la première avec le focus), dont le
          // montant qui dépasse le reste à payer relu par le back. Inscription
          // annulée, cotisation retirée ou événement annulé entre-temps : la
          // raison du back en notification, fenêtre fermée (le tableau relu le
          // montre). 404 et 403 : un nouvel essai échouerait pareil.
          onError: (error) => {
            const result = applyShownServerErrors(error, form.setError, (field) =>
              SHOWN_FIELDS.has(field),
            );

            if (result) {
              if (result.hiddenMessage) {
                toast.error(result.hiddenMessage);

                if (result.shownCount === 0) {
                  onClose();
                }
              } else if (result.shownCount === 0) {
                toast.error("Impossible d'enregistrer le paiement. Réessayez.");
              }

              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Cet événement n'existe plus.");
              onClose();

              return;
            }

            if (isForbiddenError(error)) {
              toast.error("Vous n'avez pas le droit de suivre les cotisations.");
              onClose();

              return;
            }

            toast.error("Impossible d'enregistrer le paiement. Réessayez.");
          },
        },
      ),
    )(submitEvent);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormField
        label="Montant"
        required
        inputMode="numeric"
        autoComplete="off"
        maxLength={20}
        error={errors.amount?.message}
        trailing={
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-base text-muted-foreground"
          >
            Ar
          </span>
        }
        hint={<AmountHint control={form.control} remaining={row.remaining} />}
        {...form.register('amount')}
      />
      <FormField
        label="Date du paiement"
        required
        type="date"
        max={toChoirDateInput()}
        className={NATIVE_PICKER_CLASS}
        error={errors.paid_on?.message}
        {...form.register('paid_on')}
      />
      <FormTextarea
        label="Commentaire"
        optional
        maxLength={DUES_COMMENT_MAX}
        error={errors.comment?.message}
        hint={
          <p className="text-sm text-muted-foreground">
            Mode de paiement, numéro de reçu…
          </p>
        }
        {...form.register('comment')}
      />
      <DialogFooter className="gap-3 sm:items-center">
        <DialogClose asChild>
          <ActionButton
            type="button"
            variant="ghost"
            disabled={record.isPending}
            className="text-muted-foreground sm:w-auto"
          >
            Annuler
          </ActionButton>
        </DialogClose>
        <ActionButton
          type="submit"
          loading={record.isPending}
          className="gap-2.5 sm:w-auto"
        >
          <Plus aria-hidden className="size-5" />
          Enregistrer le paiement
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

// Plus rien à enregistrer (ligne changée pendant que la fenêtre était
// ouverte) : la raison, à la place du formulaire, et « Fermer », qui prend le
// focus (le champ qui l'avait a disparu avec le formulaire) et porte la raison
// en description, lue avec lui.
function RecordClosedNotice({ reason }: { reason: string }) {
  const reasonId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <p id={reasonId} className="text-base">
        {reason}
      </p>
      <DialogFooter>
        <DialogClose asChild>
          <ActionButton
            ref={closeRef}
            type="button"
            variant="outline"
            aria-describedby={reasonId}
            className="sm:w-auto"
          >
            Fermer
          </ActionButton>
        </DialogClose>
      </DialogFooter>
    </div>
  );
}

// « Soa Ravelo, avec 1 invité : 20 000 Ar dus, 15 000 Ar déjà payés. »
function getRowSummary(row: EventDuesRow): string {
  const name = getFullName(row.member) || 'Nom non renseigné';
  const paid = row.paid > 0 ? `, ${formatAriary(row.paid)} déjà payés` : '';

  return `${name}, ${formatDuesPeople(row.subscription.guests_count)} : ${formatAriary(row.due)} dus${paid}.`;
}

type RecordDuesPaymentDialogProps = {
  uuid: string;
  // Ligne de la personne qui paie, relue dans le tableau ; gardée pendant
  // l'animation de sortie.
  row: EventDuesRow | null;
  eventCancelled: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// « Enregistrer un paiement » (KAN-120) : montant (le reste à payer proposé,
// jamais plus), jour du paiement (aujourd'hui proposé, jamais après) et
// commentaire facultatif. Feuille en bas sur mobile, fenêtre centrée dès `md`.
// Le formulaire repart de zéro à chaque ouverture ; pendant l'envoi, la
// fenêtre ne se ferme pas. Si la ligne relue n'a plus rien à payer (paiement
// saisi ailleurs, inscription ou événement annulés), la raison remplace le
// formulaire.
export function RecordDuesPaymentDialog({
  uuid,
  row,
  eventCancelled,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: RecordDuesPaymentDialogProps) {
  const record = useRecordDuesPayment();
  // Ligne affichée : celle du tableau relu, sauf pendant l'envoi (le tableau
  // renvoyé par le paiement arrive avant la fermeture de la fenêtre, et ne
  // doit pas changer l'aide du montant ni afficher « Tout est payé » sous les
  // yeux) et une fois la fenêtre fermée (l'animation de sortie garde ce qui
  // était affiché).
  const [shownRow, setShownRow] = useState(row);

  if (open && !record.isPending && shownRow !== row) {
    setShownRow(row);
  }

  const closedReason = shownRow
    ? getDuesPaymentClosedReason(shownRow, eventCancelled)
    : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !record.isPending) {
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={record.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[92dvh] overflow-y-auto"
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Enregistrer un paiement
          </DialogTitle>
          <DialogDescription className="text-base wrap-anywhere">
            {shownRow ? getRowSummary(shownRow) : null}
          </DialogDescription>
        </DialogHeader>
        {shownRow && closedReason ? (
          <RecordClosedNotice reason={closedReason} />
        ) : null}
        {shownRow && !closedReason ? (
          <RecordDuesPaymentForm
            key={shownRow.member.id}
            uuid={uuid}
            row={shownRow}
            record={record}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}
