import { ActionButton } from '@/components/common/action-button';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type ConflictDialogProps = {
  open: boolean;
  pending: boolean;
  onClose: () => void;
  // Abandonne le texte de l'écran pour la dernière version enregistrée.
  onReload: () => void;
  // Enregistre le texte de l'écran à la place de la dernière version.
  onOverwrite: () => void;
};

// Enregistrement refusé (409) : quelqu'un d'autre a modifié le document depuis
// son ouverture. Rien n'est perdu tant que rien n'est choisi : le texte reste
// dans l'éditeur, « Revenir à mon texte » permet de le copier.
export function ConflictDialog({
  open,
  pending,
  onClose,
  onReload,
  onOverwrite,
}: ConflictDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) {
          onClose();
        }
      }}
    >
      <SheetDialogContent closeDisabled={pending}>
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Document modifié entre-temps
          </DialogTitle>
          <DialogDescription className="text-base">
            Quelqu&apos;un d&apos;autre a enregistré ce document depuis que vous
            l&apos;avez ouvert. Votre texte n&apos;est pas enregistré.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <ActionButton type="button" disabled={pending} onClick={onClose}>
            Revenir à mon texte
          </ActionButton>
          <ActionButton
            type="button"
            variant="outline"
            disabled={pending}
            onClick={onReload}
            className="h-auto min-h-14 py-2 whitespace-normal"
          >
            Ouvrir la dernière version (mon texte est perdu)
          </ActionButton>
          <ActionButton
            type="button"
            variant="outline"
            loading={pending}
            onClick={onOverwrite}
            className="h-auto min-h-14 py-2 whitespace-normal text-destructive hover:text-destructive"
          >
            Remplacer par mon texte (l&apos;autre version est perdue)
          </ActionButton>
        </div>
      </SheetDialogContent>
    </Dialog>
  );
}
