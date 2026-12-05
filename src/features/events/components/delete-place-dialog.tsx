import { Trash2 } from 'lucide-react';
import { useState } from 'react';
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

import { useDeletePlace } from '../hooks/use-delete-place';
import type { Place } from '../types';

type DeletePlaceDialogProps = {
  // Lieu à supprimer ; `null` : fenêtre fermée.
  place: Place | null;
  onClose: () => void;
  // Rend le focus au bouton qui a ouvert la fenêtre, ou à « Ajouter un lieu »
  // après la suppression (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Confirmation de la suppression d'un lieu qui ne sert à aucun événement
// (KAN-117). Refusée (un événement l'a pris entre-temps), la raison du back
// s'affiche. Pendant l'envoi, la fenêtre ne se ferme pas.
export function DeletePlaceDialog({
  place,
  onClose,
  onCloseAutoFocus,
}: DeletePlaceDialogProps) {
  const remove = useDeletePlace();
  // Dernier lieu montré : le texte reste en place pendant l'animation de
  // fermeture (motif React « ajuster un état pendant le rendu »).
  const [shown, setShown] = useState(place);

  if (place !== null && place !== shown) {
    setShown(place);
  }

  const confirm = () => {
    if (!shown) {
      return;
    }

    remove.mutate(shown.id, {
      onSuccess: () => {
        toast.success('Lieu supprimé.');
        onClose();
      },
      // Lieu qui sert depuis (422), déjà supprimé (404) ou compte qui n'a plus
      // le droit (403) : un nouvel essai échouerait pareil, la fenêtre se
      // ferme.
      onError: (error) => {
        const reason = getValidationMessage(error, 'place');

        if (reason) {
          toast.error(reason);
          onClose();
        } else if (isNotFoundError(error)) {
          toast.error("Ce lieu n'existe plus.");
          onClose();
        } else if (isForbiddenError(error)) {
          toast.error("Vous n'avez pas le droit de gérer les lieux.");
          onClose();
        } else {
          toast.error('Impossible de supprimer le lieu. Réessayez.');
        }
      },
    });
  };

  return (
    <Dialog
      open={place !== null}
      onOpenChange={(open) => {
        if (!open && !remove.isPending) {
          onClose();
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={remove.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold wrap-anywhere md:text-3xl">
            {`Supprimer « ${shown?.name ?? ''} » ?`}
          </DialogTitle>
          <DialogDescription className="text-base">
            Il ne sert à aucun événement. Il ne sera plus proposé dans le
            formulaire d'un événement.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-3 sm:items-center">
          <ActionButton
            type="button"
            variant="ghost"
            disabled={remove.isPending}
            onClick={onClose}
            className="text-muted-foreground sm:w-auto"
          >
            Annuler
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
