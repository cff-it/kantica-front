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
import { findVoice } from '@/lib/voices';
import type { Voice } from '@/types';

import { useDeleteVoiceType } from '../hooks/use-delete-voice-type';
import type { VoiceType } from '../types';
import { getMembersCountLabel } from '../utils';

type DeleteVoiceTypeDialogProps = {
  // Type à supprimer ; `null` : fenêtre fermée.
  voiceType: VoiceType | null;
  // Son pupitre : un même nom (« Léger ») existe dans plusieurs pupitres.
  voiceGroup?: Voice;
  onClose: () => void;
  // Rend le focus au bouton qui a ouvert la fenêtre, ou à « Ajouter un type »
  // de son pupitre après la suppression (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Texte de la confirmation : ce que perdent les membres.
function getDeleteDescription(count: number): string {
  if (count === 0) {
    return "Aucun membre n'a ce type de voix.";
  }

  return count > 1
    ? `${getMembersCountLabel(count)} le perdront ; leur pupitre reste.`
    : `${getMembersCountLabel(count)} le perdra ; son pupitre reste.`;
}

// Confirmation de la suppression d'un type de voix (KAN-116) : les membres qui
// l'ont le perdent, leur pupitre reste. Pendant l'envoi, la fenêtre ne se
// ferme pas (Échap, clic à côté, croix désactivée), comme pour une commission.
export function DeleteVoiceTypeDialog({
  voiceType,
  voiceGroup,
  onClose,
  onCloseAutoFocus,
}: DeleteVoiceTypeDialogProps) {
  const remove = useDeleteVoiceType();
  // Dernier type montré : le texte reste en place pendant l'animation de
  // fermeture (motif React « ajuster un état pendant le rendu »).
  const [shown, setShown] = useState(voiceType);
  const [shownGroup, setShownGroup] = useState(voiceGroup);

  if (voiceType !== null && voiceType !== shown) {
    setShown(voiceType);
    setShownGroup(voiceGroup);
  }

  const voiceLabel = findVoice(shownGroup)?.label;

  const confirm = () => {
    if (!shown) {
      return;
    }

    remove.mutate(shown.id, {
      onSuccess: () => {
        toast.success('Type de voix supprimé.');
        onClose();
      },
      // Type déjà supprimé (404) ou compte qui n'est plus admin (403) : un
      // nouvel essai échouerait pareil, la fenêtre se ferme.
      onError: (error) => {
        if (isNotFoundError(error)) {
          toast.error("Ce type de voix n'existe plus.");
          onClose();
        } else if (isForbiddenError(error)) {
          toast.error('Seul un admin peut gérer les types de voix.');
          onClose();
        } else {
          toast.error('Impossible de supprimer le type de voix. Réessayez.');
        }
      },
    });
  };

  return (
    <Dialog
      open={voiceType !== null}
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
            {voiceLabel ? `Pupitre ${voiceLabel}. ` : null}
            {getDeleteDescription(shown?.members_count ?? 0)}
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
