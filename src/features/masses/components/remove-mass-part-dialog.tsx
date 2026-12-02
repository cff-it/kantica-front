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

type RemoveMassPartDialogProps = {
  // Libellé de l'élément ; fermé sans lui.
  label: string | null;
  // L'élément a un chant ou un texte, qui partira avec lui.
  hasContent: boolean;
  pending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
};

// Confirmation avant de retirer un élément d'une messe (KAN-107) : il part avec
// son chant, l'ordre de ses strophes et son texte. La structure des messes ne
// change pas. Ne se ferme pas pendant l'envoi.
export function RemoveMassPartDialog({
  label,
  hasContent,
  pending,
  onConfirm,
  onOpenChange,
}: RemoveMassPartDialogProps) {
  return (
    <Dialog
      open={label !== null}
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
            Retirer cet élément ?
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            « {label} » quittera cette messe
            {hasContent ? ', avec son chant ou son texte' : ''}. La structure
            des messes ne change pas.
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
