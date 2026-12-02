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

import { useDeleteMassSetting } from '../hooks/use-delete-mass-setting';
import { getMassSettingSongsLabel } from '../mass-settings';
import type { MassSetting } from '../types';

type DeleteMassSettingDialogProps = {
  // Messe chantée à supprimer ; `null` : fenêtre fermée.
  massSetting: MassSetting | null;
  onClose: () => void;
};

// Confirmation de la suppression d'une messe chantée (KAN-99, décision du
// cadrage) : elle annonce combien de chants y sont rattachés ; ils restent au
// répertoire, sans messe chantée. Pendant l'envoi, la fenêtre ne se ferme pas.
export function DeleteMassSettingDialog({
  massSetting,
  onClose,
}: DeleteMassSettingDialogProps) {
  const remove = useDeleteMassSetting();
  // Dernière messe chantée montrée : le texte reste en place pendant
  // l'animation de fermeture (motif React « ajuster un état pendant le rendu »).
  const [shown, setShown] = useState(massSetting);

  if (massSetting !== null && massSetting !== shown) {
    setShown(massSetting);
  }

  const count = shown?.songs_count ?? 0;

  const confirm = () => {
    if (!shown) {
      return;
    }

    remove.mutate(shown.id, {
      onSuccess: () => {
        toast.success('Messe chantée supprimée.');
        onClose();
      },
      // Messe chantée déjà supprimée (404) ou droit retiré (403) : un nouvel
      // essai échouerait pareil, la fenêtre se ferme.
      onError: (error) => {
        if (isNotFoundError(error)) {
          toast.error('Cette messe chantée n\'existe plus.');
          onClose();
        } else if (isForbiddenError(error)) {
          toast.error('Vous n\'avez pas le droit de supprimer les messes chantées.');
          onClose();
        } else {
          toast.error('Impossible de supprimer la messe chantée. Réessayez.');
        }
      },
    });
  };

  return (
    <Dialog
      open={massSetting !== null}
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
              ? 'Aucun chant n\'est rattaché à cette messe chantée.'
              : `${getMassSettingSongsLabel(count)} ${count > 1 ? 'y sont rattachés : ils resteront' : 'y est rattaché : il restera'} au répertoire, sans messe chantée.`}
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
