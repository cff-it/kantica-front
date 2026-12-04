import { useState } from 'react';

import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { useSetCommissionMembers } from '../hooks/use-set-commission-members';
import type { Commission } from '../types';
import { MembersPicker } from './members-picker';

type CommissionMembersDialogProps = {
  // Commission dont on choisit les membres ; `null` : fenêtre fermée.
  commission: Commission | null;
  onClose: () => void;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Membres d'une commission (KAN-114, aucune maquette) : le choix des membres
// des animateurs d'une messe (`MembersPicker`), feuille en bas sur mobile,
// fenêtre centrée dès `md`. Un membre peut être dans plusieurs commissions.
// Pendant l'envoi, la fenêtre ne se ferme pas : fermée, elle perdrait la
// sélection en cas d'erreur. Les notifications sont posées par le hook.
export function CommissionMembersDialog({
  commission,
  onClose,
  onCloseAutoFocus,
}: CommissionMembersDialogProps) {
  const save = useSetCommissionMembers();
  // Dernière commission montrée : le titre reste en place pendant l'animation
  // de fermeture.
  const [shown, setShown] = useState(commission);

  if (commission !== null && commission !== shown) {
    setShown(commission);
  }

  return (
    <Dialog
      open={commission !== null}
      onOpenChange={(open) => {
        if (!open && !save.isPending) {
          onClose();
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={save.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
        className="flex h-[85dvh] flex-col gap-4 md:h-[min(44rem,90dvh)] md:max-w-xl"
      >
        <DialogHeader className="gap-1 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold wrap-anywhere md:text-3xl">
            {`Membres de « ${shown?.name ?? ''} »`}
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Ils reçoivent les droits de la commission, en plus de ceux de leur
            rôle.
          </DialogDescription>
        </DialogHeader>
        {commission ? (
          <MembersPicker
            initial={commission.members}
            pending={save.isPending}
            onSave={(memberIds) =>
              save.mutate(
                { id: commission.id, memberIds },
                {
                  onSuccess: onClose,
                  // Commission supprimée entre-temps ou compte qui n'est plus
                  // admin : un nouvel essai échouerait pareil.
                  onError: (error) => {
                    if (isNotFoundError(error) || isForbiddenError(error)) {
                      onClose();
                    }
                  },
                },
              )
            }
            selectedLabel="Membres choisis"
            emptyLabel="Aucun membre choisi."
          />
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}
