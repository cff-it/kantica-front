import { zodResolver } from '@hookform/resolvers/zod';
import { type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import { useSaveCommission } from '../hooks/use-save-commission';
import { commissionSchema, type CommissionFormInput } from '../schemas';
import type { Commission } from '../types';

type CommissionFormProps = {
  // Commission à renommer ; absente pour un ajout.
  commission?: Commission;
  // Enregistrement, porté par la fenêtre : elle ne se ferme pas tant qu'il est
  // en cours (voir `CommissionFormDialog`).
  save: ReturnType<typeof useSaveCommission>;
  onClose: () => void;
};

function CommissionForm({ commission, save, onClose }: CommissionFormProps) {
  const form = useForm<CommissionFormInput>({
    resolver: zodResolver(commissionSchema),
    defaultValues: { name: commission?.name ?? '' },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // La fenêtre est rendue dans un portail : sans cet arrêt, l'envoi
    // remonterait l'arbre des composants jusqu'à un formulaire parent.
    event.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        { id: commission?.id, input: values },
        {
          onSuccess: () => {
            toast.success(
              commission ? 'Commission renommée.' : 'Commission ajoutée.',
            );
            onClose();
          },
          // 422 (nom déjà pris) : sous le champ. Commission supprimée
          // entre-temps (404) ou compte qui n'est plus admin (403) : un
          // nouvel essai échouerait pareil, notification et fenêtre fermée.
          onError: (error) => {
            if (applyServerErrors(error, form.setError)) {
              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Cette commission n'existe plus.");
              onClose();

              return;
            }

            if (isForbiddenError(error)) {
              toast.error('Seul un admin peut gérer les commissions.');
              onClose();

              return;
            }

            toast.error("Impossible d'enregistrer la commission. Réessayez.");
          },
        },
      ),
    )(event);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <DialogHeader className="gap-2">
        <DialogTitle className="text-2xl font-semibold md:text-3xl">
          {commission ? 'Renommer la commission' : 'Nouvelle commission'}
        </DialogTitle>
        <DialogDescription className="text-base">
          {commission
            ? 'Ses membres et ses droits restent.'
            : 'Choisissez ensuite ses membres et ses droits.'}
        </DialogDescription>
      </DialogHeader>

      <FormField
        label="Nom"
        required
        autoComplete="off"
        maxLength={50}
        error={form.formState.errors.name?.message}
        {...form.register('name')}
      />

      <DialogFooter className="gap-3 sm:items-center">
        <DialogClose asChild>
          <ActionButton
            type="button"
            variant="ghost"
            disabled={save.isPending}
            className="text-muted-foreground sm:w-auto"
          >
            Annuler
          </ActionButton>
        </DialogClose>
        <ActionButton
          type="submit"
          loading={save.isPending}
          className="sm:w-auto"
        >
          Enregistrer
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

type CommissionFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Commission à renommer ; absente pour un ajout.
  commission?: Commission;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Fenêtre « Nouvelle commission » ou « Renommer la commission » (KAN-114,
// aucune maquette, sur le modèle de « Nouveau livret ») : le nom seul. Feuille
// en bas sur mobile, fenêtre centrée dès `md`. Le formulaire est démonté à la
// fermeture : il repart du nom de la commission à chaque ouverture. Pendant
// l'envoi, la fenêtre ne se ferme pas (Échap, clic à côté, croix et
// « Annuler » désactivés) : démonté, le formulaire perdrait la réponse.
export function CommissionFormDialog({
  open,
  onOpenChange,
  commission,
  onCloseAutoFocus,
}: CommissionFormDialogProps) {
  const save = useSaveCommission();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !save.isPending) {
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={save.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <CommissionForm
          commission={commission}
          save={save}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
