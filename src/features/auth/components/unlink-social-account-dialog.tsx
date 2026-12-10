import { Unlink } from 'lucide-react';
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

import { useUnlinkSocialAccount } from '../hooks/use-unlink-social-account';
import {
  getSocialErrorMessage,
  getSocialFailureMessage,
  isUnauthenticatedError,
  SOCIAL_PROVIDER_LABELS,
} from '../social';
import type { SocialAccount } from '../types';

type UnlinkSocialAccountDialogProps = {
  // Compte à délier ; `null` : fenêtre fermée.
  account: SocialAccount | null;
  onClose: () => void;
  // Rend le focus au bouton « Délier » de la ligne, ou au titre de l'écran
  // quand ce bouton a disparu (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Confirmation avant de délier un compte Google ou Facebook (KAN-2). Le back
// ferme alors les sessions des autres appareils et refuse de retirer le
// dernier moyen de connexion (409, son message est montré). Pendant l'envoi,
// la fenêtre ne se ferme pas, comme pour une commission.
export function UnlinkSocialAccountDialog({
  account,
  onClose,
  onCloseAutoFocus,
}: UnlinkSocialAccountDialogProps) {
  const unlink = useUnlinkSocialAccount();
  // Dernier compte montré : le texte reste en place pendant l'animation de
  // fermeture (motif React « ajuster un état pendant le rendu »).
  const [shown, setShown] = useState(account);

  if (account !== null && account !== shown) {
    setShown(account);
  }

  const label = shown ? SOCIAL_PROVIDER_LABELS[shown.provider] : '';

  const confirm = () => {
    if (!shown) {
      return;
    }

    unlink.mutate(shown.provider, {
      onSuccess: () => {
        toast.success(`Compte ${label} délié.`);
        onClose();
      },
      onError: (error) => {
        const refusal = getSocialErrorMessage(error);

        if (refusal) {
          // Refus expliqué par le back (dernier moyen de connexion, compte
          // déjà délié) : un nouvel essai échouerait pareil.
          toast.error(refusal);
          onClose();
        } else if (isUnauthenticatedError(error)) {
          // Session expirée : l'intercepteur renvoie déjà à la connexion.
          onClose();
        } else {
          toast.error(
            getSocialFailureMessage(
              error,
              'Impossible de délier le compte. Réessayez.',
            ),
          );
        }
      },
    });
  };

  return (
    <Dialog
      open={account !== null}
      onOpenChange={(open) => {
        if (!open && !unlink.isPending) {
          onClose();
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={unlink.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className="gap-2">
          <DialogTitle className="text-2xl font-semibold wrap-anywhere md:text-3xl">
            {`Délier votre compte ${label} ?`}
          </DialogTitle>
          <DialogDescription className="text-base wrap-anywhere">
            {/* « avec votre compte Google », et non « avec <adresse> » : cette
                adresse est souvent aussi celle du compte Kantica, et la
                phrase semblerait lui fermer toute connexion. */}
            {`Vous ne pourrez plus vous connecter à Kantica avec votre compte ${label}${shown?.email ? ` (${shown.email})` : ''}. Vos sessions sur vos autres appareils seront fermées ; celle-ci reste ouverte.`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-3 sm:items-center">
          <ActionButton
            type="button"
            variant="ghost"
            disabled={unlink.isPending}
            onClick={onClose}
            className="text-muted-foreground sm:w-auto"
          >
            Annuler
          </ActionButton>
          <ActionButton
            type="button"
            loading={unlink.isPending}
            onClick={confirm}
            className="gap-2.5 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
          >
            <Unlink aria-hidden className="size-5" />
            Délier
          </ActionButton>
        </DialogFooter>
      </SheetDialogContent>
    </Dialog>
  );
}
