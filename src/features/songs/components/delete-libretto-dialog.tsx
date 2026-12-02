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

import { useDeleteLibretto } from '../hooks/use-delete-libretto';
import { getLibrettoSongsLabel } from '../libretti';
import type { Libretto } from '../types';

type DeleteLibrettoDialogProps = {
  // Livret à supprimer ; `null` : fenêtre fermée.
  libretto: Libretto | null;
  onClose: () => void;
};

// Confirmation de la suppression d'un livret (KAN-96, décision du cadrage) :
// elle annonce combien de chants y ont une page (`songs_count`) ; ils perdent
// cette page sans quitter le répertoire. Pendant l'envoi, la fenêtre ne se
// ferme pas (Échap, clic à côté, croix désactivée), comme pour une catégorie.
export function DeleteLibrettoDialog({
  libretto,
  onClose,
}: DeleteLibrettoDialogProps) {
  const remove = useDeleteLibretto();
  // Dernier livret montré : le texte reste en place pendant l'animation de
  // fermeture (motif React « ajuster un état pendant le rendu »).
  const [shown, setShown] = useState(libretto);

  if (libretto !== null && libretto !== shown) {
    setShown(libretto);
  }

  const count = shown?.songs_count ?? 0;

  const confirm = () => {
    if (!shown) {
      return;
    }

    remove.mutate(shown.id, {
      onSuccess: () => {
        toast.success('Livret supprimé.');
        onClose();
      },
      // Livret déjà supprimé (404) ou droit retiré (403) : un nouvel essai
      // échouerait pareil, la fenêtre se ferme.
      onError: (error) => {
        if (isNotFoundError(error)) {
          toast.error('Ce livret n\'existe plus.');
          onClose();
        } else if (isForbiddenError(error)) {
          toast.error('Vous n\'avez pas le droit de supprimer les livrets.');
          onClose();
        } else {
          toast.error('Impossible de supprimer le livret. Réessayez.');
        }
      },
    });
  };

  return (
    <Dialog
      open={libretto !== null}
      onOpenChange={(open) => {
        if (!open && !remove.isPending) {
          onClose();
        }
      }}
    >
      <SheetDialogContent closeDisabled={remove.isPending}>
        <DialogHeader className="gap-2">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            {`Supprimer « ${shown?.name ?? ''} » ?`}
          </DialogTitle>
          <DialogDescription className="text-base">
            {count === 0
              ? 'Aucun chant n\'a de page dans ce livret.'
              : `${getLibrettoSongsLabel(count)} ${count > 1 ? 'ont' : 'a'} une page dans ce livret : ${count > 1 ? 'ils la perdront' : 'il la perdra'}, sans quitter le répertoire.`}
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
