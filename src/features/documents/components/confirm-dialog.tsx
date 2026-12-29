import type { ReactNode } from 'react';

import { ActionButton } from '@/components/common/action-button';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel: ReactNode;
  pending: boolean;
  onConfirm: () => void;
  onCloseAutoFocus?: (event: Event) => void;
};

// Confirmation d'une suppression (document, catégorie). Pendant l'envoi, la
// fenêtre ne se ferme pas.
export function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  pending,
  onConfirm,
  onCloseAutoFocus,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) {
          onClose();
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={pending}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold wrap-anywhere md:text-3xl">
            {title}
          </DialogTitle>
          <DialogDescription className="text-base">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-3 sm:items-center">
          <ActionButton
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={onClose}
            className="text-muted-foreground sm:w-auto"
          >
            Annuler
          </ActionButton>
          <ActionButton
            type="button"
            loading={pending}
            onClick={onConfirm}
            className="gap-2.5 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
          >
            {confirmLabel}
          </ActionButton>
        </DialogFooter>
      </SheetDialogContent>
    </Dialog>
  );
}
