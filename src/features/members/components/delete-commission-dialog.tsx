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

import { useDeleteCommission } from '../hooks/use-delete-commission';
import { getCommissionMembersLabel } from '../rights';
import type { Commission } from '../types';

type DeleteCommissionDialogProps = {
  // Commission à supprimer ; `null` : fenêtre fermée.
  commission: Commission | null;
  onClose: () => void;
  // Rend le focus au bouton qui a ouvert la fenêtre, ou à « Nouvelle
  // commission » après la suppression (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Texte de la confirmation : ce que perdent les membres.
function getDeleteDescription(count: number): string {
  if (count === 0) {
    return "Elle n'a aucun membre.";
  }

  return `${getCommissionMembersLabel(count)} ${count > 1 ? 'perdront' : 'perdra'} ses droits ; ceux de leur rôle restent.`;
}

// Confirmation de la suppression d'une commission (KAN-114) : ses membres
// perdent ses droits, ceux de leur rôle restent. Pendant l'envoi, la fenêtre
// ne se ferme pas (Échap, clic à côté, croix désactivée), comme pour un livret.
export function DeleteCommissionDialog({
  commission,
  onClose,
  onCloseAutoFocus,
}: DeleteCommissionDialogProps) {
  const remove = useDeleteCommission();
  // Dernière commission montrée : le texte reste en place pendant l'animation
  // de fermeture (motif React « ajuster un état pendant le rendu »).
  const [shown, setShown] = useState(commission);

  if (commission !== null && commission !== shown) {
    setShown(commission);
  }

  const confirm = () => {
    if (!shown) {
      return;
    }

    remove.mutate(shown.id, {
      onSuccess: () => {
        toast.success('Commission supprimée.');
        onClose();
      },
      // Commission déjà supprimée (404) ou compte qui n'est plus admin (403) :
      // un nouvel essai échouerait pareil, la fenêtre se ferme.
      onError: (error) => {
        if (isNotFoundError(error)) {
          toast.error("Cette commission n'existe plus.");
          onClose();
        } else if (isForbiddenError(error)) {
          toast.error('Seul un admin peut gérer les commissions.');
          onClose();
        } else {
          toast.error('Impossible de supprimer la commission. Réessayez.');
        }
      },
    });
  };

  return (
    <Dialog
      open={commission !== null}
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
        <DialogHeader className="gap-2">
          <DialogTitle className="text-2xl font-semibold wrap-anywhere md:text-3xl">
            {`Supprimer « ${shown?.name ?? ''} » ?`}
          </DialogTitle>
          <DialogDescription className="text-base">
            {getDeleteDescription(shown?.members.length ?? 0)}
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
