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

import { getCategorySongsLabel } from '../categories';
import { useDeleteSongCategory } from '../hooks/use-delete-song-category';
import type { SongCategory } from '../types';
import { getCategoryRefusal } from '../utils';

type DeleteCategoryDialogProps = {
  // Catégorie à supprimer ; `null` : fenêtre fermée.
  category: SongCategory | null;
  onClose: () => void;
};

// Confirmation de la suppression d'une catégorie (KAN-95, décision du
// cadrage) : elle annonce combien de chants la portent (`songs_count`), qui la
// perdront sans quitter le répertoire. Pendant l'envoi, la fenêtre ne se ferme
// pas (Échap, clic à côté, croix désactivée), comme « Animation de la messe ».
export function DeleteCategoryDialog({
  category,
  onClose,
}: DeleteCategoryDialogProps) {
  const remove = useDeleteSongCategory();
  // Dernière catégorie montrée : le texte reste en place pendant l'animation de
  // fermeture (motif React « ajuster un état pendant le rendu »).
  const [shown, setShown] = useState(category);

  if (category !== null && category !== shown) {
    setShown(category);
  }

  const count = shown?.songs_count ?? 0;

  const confirm = () => {
    if (!shown) {
      return;
    }

    remove.mutate(shown.id, {
      onSuccess: () => {
        toast.success('Catégorie supprimée.');
        onClose();
      },
      // Temps liturgique (422), catégorie déjà supprimée (404) ou droit
      // retiré (403) : un nouvel essai échouerait pareil, la fenêtre se ferme.
      onError: (error) => {
        const refusal = getCategoryRefusal(error);

        if (refusal) {
          toast.error(refusal);
          onClose();
        } else if (isNotFoundError(error)) {
          toast.error('Cette catégorie n\'existe plus.');
          onClose();
        } else if (isForbiddenError(error)) {
          toast.error('Vous n\'avez pas le droit de supprimer les catégories.');
          onClose();
        } else {
          toast.error('Impossible de supprimer la catégorie. Réessayez.');
        }
      },
    });
  };

  return (
    <Dialog
      open={category !== null}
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
              ? 'Aucun chant ne porte cette catégorie.'
              : `${getCategorySongsLabel(count)} ${count > 1 ? 'portent' : 'porte'} cette catégorie : ${count > 1 ? 'ils la perdront' : 'il la perdra'}, sans quitter le répertoire.`}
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
