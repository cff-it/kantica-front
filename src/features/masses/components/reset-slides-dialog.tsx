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

type ResetSlidesDialogProps = {
  open: boolean;
  pending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Confirmation de « Réinitialiser les diapositives » (KAN-124) : toutes
// repartent du programme de la messe, sans retour possible. Ne se ferme pas
// pendant l'envoi.
export function ResetSlidesDialog({
  open,
  pending,
  onConfirm,
  onOpenChange,
  onCloseAutoFocus,
}: ResetSlidesDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && pending) {
          return;
        }

        onOpenChange(next);
      }}
    >
      <SheetDialogContent
        closeDisabled={pending}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Réinitialiser les diapositives ?
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Toutes les diapositives repartent du programme de la messe : les
            retouches, les diapositives ajoutées et les suppressions seront
            perdues.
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
            Réinitialiser
          </ActionButton>
        </DialogFooter>
      </SheetDialogContent>
    </Dialog>
  );
}
