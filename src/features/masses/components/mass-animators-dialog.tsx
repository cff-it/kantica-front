import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { MembersPicker } from '@/features/members';

import { useSetMassAnimators } from '../hooks/use-set-mass-animators';
import type { MassAnimator } from '../types';

type MassAnimatorsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  massUuid: string;
  // Animateurs enregistrés : cochés à l'ouverture.
  animators: MassAnimator[];
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Choix des animateurs d'une messe (KAN-26 ; droit « régler les messes »,
// KAN-114). Aucune maquette (décision du cadrage) : feuille en bas sur mobile,
// fenêtre centrée dès `md`, comme le choix d'un cantique. Le choix des membres
// (`MembersPicker`) est celui des commissions : recherche dans la liste des
// membres, cases à cocher, puis « Enregistrer » envoie la liste complète.
//
// Pendant l'envoi, la fenêtre ne se ferme pas (Échap, clic à côté, croix),
// comme « Nouvelle messe » : fermée, elle perdrait la sélection en cas
// d'erreur (revue de la PR). La mutation vit ici, et non dans la liste, pour
// que la fermeture après le succès ait lieu même si la liste change.
export function MassAnimatorsDialog({
  open,
  onOpenChange,
  massUuid,
  animators,
  onCloseAutoFocus,
}: MassAnimatorsDialogProps) {
  const save = useSetMassAnimators(massUuid);

  const changeOpen = (next: boolean) => {
    if (!next && save.isPending) {
      return;
    }

    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <SheetDialogContent
        closeDisabled={save.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
        className="flex h-[85dvh] flex-col gap-4 md:h-[min(44rem,90dvh)] md:max-w-xl"
      >
        <DialogHeader className="gap-1 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Animation de la messe
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Cochez le ou les membres qui animent cette messe.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <MembersPicker
            initial={animators}
            pending={save.isPending}
            onSave={(memberIds) =>
              save.mutate(memberIds, { onSuccess: () => onOpenChange(false) })
            }
            selectedLabel="Animateurs choisis"
            emptyLabel="Aucun animateur choisi."
          />
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}
