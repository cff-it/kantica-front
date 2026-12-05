import { Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router';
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
import { getValidationMessage } from '@/lib/form-errors';

import { useDeleteEvent } from '../hooks/use-delete-event';
import type { EventDetail } from '../types';

type DeleteEventDialogProps = {
  event: EventDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Liste où revenir une fois l'événement supprimé.
  listPath: string;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Confirmation de la suppression d'un événement sans présence, inscription ni
// paiement (KAN-117). Supprimé, il quitte l'historique : retour à la liste, à
// la place de la fiche (le retour arrière ne mène pas à une fiche disparue).
// Refusée (présences ou inscriptions arrivées entre-temps), la raison du back
// s'affiche et la fiche, rechargée, ne propose plus que l'annulation.
export function DeleteEventDialog({
  event,
  open,
  onOpenChange,
  listPath,
  onCloseAutoFocus,
}: DeleteEventDialogProps) {
  const remove = useDeleteEvent();
  const navigate = useNavigate();

  const confirm = () => {
    remove.mutate(event.uuid, {
      onSuccess: () => {
        toast.success('Événement supprimé.');
        navigate(listPath, { replace: true });
      },
      onError: (error) => {
        const reason = getValidationMessage(error, 'event');

        if (reason) {
          toast.error(reason);
          onOpenChange(false);
        } else if (isNotFoundError(error)) {
          toast.error("Cet événement n'existe plus.");
          onOpenChange(false);
        } else if (isForbiddenError(error)) {
          toast.error("Vous n'avez pas le droit de gérer les événements.");
          onOpenChange(false);
        } else {
          toast.error("Impossible de supprimer l'événement. Réessayez.");
        }
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !remove.isPending) {
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={remove.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold wrap-anywhere md:text-3xl">
            {`Supprimer « ${event.name} » ?`}
          </DialogTitle>
          <DialogDescription className="text-base">
            Il disparaîtra de la liste des événements. La suppression est
            définitive.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-3 sm:items-center">
          <ActionButton
            type="button"
            variant="ghost"
            disabled={remove.isPending}
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground sm:w-auto"
          >
            Retour
          </ActionButton>
          <ActionButton
            type="button"
            loading={remove.isPending}
            onClick={confirm}
            className="gap-2.5 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
          >
            <Trash2 aria-hidden className="size-5" />
            Supprimer
          </ActionButton>
        </DialogFooter>
      </SheetDialogContent>
    </Dialog>
  );
}
