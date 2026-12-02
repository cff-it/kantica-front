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

type ReplaceReadingsDialogProps = {
  open: boolean;
  pending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
};

// Confirmation avant une nouvelle récupération des lectures du jour (KAN-109) :
// le texte des éléments de lecture, même retouché à la main, est remplacé par
// celui de l'AELF. Ne se ferme pas pendant l'envoi.
export function ReplaceReadingsDialog({
  open,
  pending,
  onConfirm,
  onOpenChange,
}: ReplaceReadingsDialogProps) {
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
      <SheetDialogContent>
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Remplacer les lectures ?
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Les lectures de cette messe, même retouchées, seront remplacées par
            celles de l'AELF pour ce jour.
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
            loading={pending}
            onClick={onConfirm}
            className="sm:w-auto"
          >
            Remplacer
          </ActionButton>
        </DialogFooter>
      </SheetDialogContent>
    </Dialog>
  );
}
