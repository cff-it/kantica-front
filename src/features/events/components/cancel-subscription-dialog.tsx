import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarX2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormTextarea } from '@/components/common/form-textarea';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useCurrentUser } from '@/features/auth';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { applyShownServerErrors } from '@/lib/form-errors';

import { getCancelDuesNotice } from '../dues';
import { useCancelOwnSubscription } from '../hooks/use-cancel-own-subscription';
import {
  SUBSCRIPTION_MESSAGE_MAX,
  cancelSubscriptionSchema,
  type CancelSubscriptionInput,
} from '../schemas';
import type { EventDetail } from '../types';
import { getManagerName } from '../utils';

type CancelSubscriptionFormProps = {
  event: EventDetail;
  cancellation: ReturnType<typeof useCancelOwnSubscription>;
  onClose: () => void;
};

function CancelSubscriptionForm({
  event,
  cancellation,
  onClose,
}: CancelSubscriptionFormProps) {
  const form = useForm<CancelSubscriptionInput>({
    resolver: zodResolver(cancelSubscriptionSchema),
    defaultValues: { message: '' },
  });
  const { errors } = form.formState;

  const onSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.stopPropagation();

    void form.handleSubmit((values) =>
      cancellation.mutate(
        { uuid: event.uuid, message: values.message.trim() },
        {
          onSuccess: () => {
            toast.success('Inscription annulée.');
            onClose();
          },
          // 422 sur `message` : sous le champ. Événement commencé ou annulé,
          // inscription déjà annulée (`subscription`) : la raison du back en
          // notification, fenêtre fermée (la fiche relue le montre). 404 et
          // 403 : un nouvel essai échouerait pareil.
          onError: (error) => {
            const result = applyShownServerErrors(
              error,
              form.setError,
              (field) => field === 'message',
            );

            if (result) {
              if (result.hiddenMessage) {
                toast.error(result.hiddenMessage);

                if (result.shownCount === 0) {
                  onClose();
                }
              } else if (result.shownCount === 0) {
                toast.error("Impossible d'annuler votre inscription. Réessayez.");
              }

              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Cet événement n'existe plus.");
              onClose();

              return;
            }

            if (isForbiddenError(error)) {
              toast.error("Vous ne pouvez pas annuler cette inscription.");
              onClose();

              return;
            }

            toast.error("Impossible d'annuler votre inscription. Réessayez.");
          },
        },
      ),
    )(submitEvent);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormTextarea
        label="Votre message"
        required
        maxLength={SUBSCRIPTION_MESSAGE_MAX}
        error={errors.message?.message}
        {...form.register('message')}
      />
      <DialogFooter className="gap-3 sm:items-center">
        <ActionButton
          type="button"
          variant="ghost"
          disabled={cancellation.isPending}
          onClick={onClose}
          className="text-muted-foreground sm:w-auto"
        >
          Retour
        </ActionButton>
        <ActionButton
          type="submit"
          loading={cancellation.isPending}
          className="gap-2.5 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
        >
          <CalendarX2 aria-hidden className="size-5" />
          Annuler mon inscription
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

type CancelSubscriptionDialogProps = {
  event: EventDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// « Annuler mon inscription » (KAN-119) : un message obligatoire, que le
// responsable reçoit par courriel (pas s'il annule sa propre inscription, ni
// sans responsable : le message reste dans la liste des inscrits). L'annulation
// prend effet tout de suite ; on se réinscrit tant que les inscriptions sont
// ouvertes. Cotisation (KAN-120) : l'inscrit qui annule ne la doit plus, et ce
// qu'il a payé est à lui rendre. Pendant l'envoi, la fenêtre ne se ferme pas.
export function CancelSubscriptionDialog({
  event,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: CancelSubscriptionDialogProps) {
  const cancellation = useCancelOwnSubscription();
  const { data: user } = useCurrentUser();
  const manager =
    event.manager && event.manager.id !== user?.id ? event.manager : null;
  const duesNotice = getCancelDuesNotice(event.me?.dues);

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
        className="max-h-[92dvh] overflow-y-auto"
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Annuler mon inscription ?
          </DialogTitle>
          <DialogDescription className="text-base wrap-anywhere">
            {manager
              ? `${getManagerName(manager)}, responsable de l'événement, recevra votre message par courriel.`
              : "Votre message reste dans la liste des inscrits, pour qui gère l'événement."}{' '}
            Vous pourrez vous réinscrire tant que les inscriptions sont ouvertes.
            {duesNotice ? ` ${duesNotice}` : null}
          </DialogDescription>
        </DialogHeader>
        <CancelSubscriptionForm
          event={event}
          cancellation={cancellation}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
