import { ActionButton } from '@/components/common/action-button';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type RemoveMassSongDialogProps = {
  // Titre du cantique et nom de la partie ; fermé sans eux.
  songTitle: string | null;
  partName: string;
  pending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
};

// Confirmation avant de retirer le cantique d'une partie (KAN-7, action non
// maquettée, validée au cadrage) : l'ordre de chant réglé pour cette messe est
// perdu. Ne se ferme pas pendant l'envoi.
export function RemoveMassSongDialog({
  songTitle,
  partName,
  pending,
  onConfirm,
  onOpenChange,
}: RemoveMassSongDialogProps) {
  return (
    <Dialog
      open={songTitle !== null}
      onOpenChange={(open) => {
        if (!open && pending) {
          return;
        }

        onOpenChange(open);
      }}
    >
      <SheetDialogContent>
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Retirer ce cantique ?
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            « {songTitle} » quittera la partie « {partName} », avec l'ordre de
            ses sections. Le cantique reste au répertoire.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-3 sm:items-center">
          <DialogClose asChild>
            <ActionButton
              type="button"
              variant="ghost"
              disabled={pending}
              className="text-muted-foreground sm:w-auto"
            >
              Annuler
            </ActionButton>
          </DialogClose>
          <ActionButton
            type="button"
            variant="destructive"
            loading={pending}
            onClick={onConfirm}
            className="sm:w-auto"
          >
            Retirer
          </ActionButton>
        </DialogFooter>
      </SheetDialogContent>
    </Dialog>
  );
}
