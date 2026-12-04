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
import { getFullName } from '@/lib/names';

import { useDeleteExternal } from '../hooks/use-delete-external';
import type { External } from '../types';

type DeleteExternalDialogProps = {
  // Externe à supprimer ; `null` : fenêtre fermée.
  external: External | null;
  onClose: () => void;
  // Rend le focus au bouton qui a ouvert la fenêtre, ou à « Ajouter un
  // externe » après la suppression (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Confirmation de la suppression d'un externe (KAN-115) : il quitte la liste
// des externes et la fiche de son membre de rattachement. Pendant l'envoi, la
// fenêtre ne se ferme pas (Échap, clic à côté, croix désactivée), comme pour
// un type de voix.
export function DeleteExternalDialog({
  external,
  onClose,
  onCloseAutoFocus,
}: DeleteExternalDialogProps) {
  const remove = useDeleteExternal();
  // Dernier externe montré : le texte reste en place pendant l'animation de
  // fermeture (motif React « ajuster un état pendant le rendu »).
  const [shown, setShown] = useState(external);

  if (external !== null && external !== shown) {
    setShown(external);
  }

  const confirm = () => {
    if (!shown) {
      return;
    }

    remove.mutate(shown.id, {
      onSuccess: () => {
        toast.success('Externe supprimé.');
        onClose();
      },
      // Externe déjà supprimé (404) ou compte qui n'a plus le droit (403) : un
      // nouvel essai échouerait pareil, la fenêtre se ferme.
      onError: (error) => {
        if (isNotFoundError(error)) {
          toast.error("Cet externe n'existe plus.");
          onClose();
        } else if (isForbiddenError(error)) {
          toast.error("Vous n'avez pas le droit de gérer les externes.");
          onClose();
        } else {
          toast.error("Impossible de supprimer l'externe. Réessayez.");
        }
      },
    });
  };

  return (
    <Dialog
      open={external !== null}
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
            {`Supprimer ${shown ? getFullName(shown) : ''} ?`}
          </DialogTitle>
          <DialogDescription className="text-base">
            {shown?.member
              ? `Il quittera la liste des externes et la fiche de ${getFullName(shown.member)}.`
              : 'Il quittera la liste des externes.'}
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
