import { Ban } from 'lucide-react';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { useSetEventCancellation } from '../hooks/use-set-event-cancellation';
import type { EventDetail } from '../types';

type CancelEventDialogProps = {
  event: EventDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Confirmation de « Annuler l'événement » (KAN-117) : il reste dans les listes,
// marqué « Annulé », et ses présences ne se saisissent plus ; « Rétablir
// l'événement » le rend. Pendant l'envoi, la fenêtre ne se ferme pas.
export function CancelEventDialog({
  event,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: CancelEventDialogProps) {
  const cancellation = useSetEventCancellation();

  const confirm = () => {
    cancellation.mutate(
      { uuid: event.uuid, cancelled: true },
      {
        onSuccess: () => {
          toast.success('Événement annulé.');
          onOpenChange(false);
        },
        // Événement supprimé entre-temps (la fiche, rechargée, le dit) ou
        // compte qui n'a plus le droit : un nouvel essai échouerait pareil.
        onError: (error) => {
          if (isNotFoundError(error)) {
            toast.error("Cet événement n'existe plus.");
            onOpenChange(false);
          } else if (isForbiddenError(error)) {
            toast.error("Vous n'avez pas le droit de gérer les événements.");
            onOpenChange(false);
          } else {
            toast.error("Impossible d'annuler l'événement. Réessayez.");
          }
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
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold wrap-anywhere md:text-3xl">
            {`Annuler « ${event.name} » ?`}
          </DialogTitle>
          <DialogDescription className="text-base">
            L'événement reste dans la liste, marqué « Annulé », et ses
            présences ne se saisissent plus. Vous pourrez le rétablir.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-3 sm:items-center">
          <ActionButton
            type="button"
            variant="ghost"
            disabled={cancellation.isPending}
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground sm:w-auto"
          >
            Retour
          </ActionButton>
          <ActionButton
            type="button"
            loading={cancellation.isPending}
            onClick={confirm}
            className="gap-2.5 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
          >
            <Ban aria-hidden className="size-5" />
            Annuler l'événement
          </ActionButton>
        </DialogFooter>
      </SheetDialogContent>
    </Dialog>
  );
}
