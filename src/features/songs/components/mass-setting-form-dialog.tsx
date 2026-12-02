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

import { useSaveMassSetting } from '../hooks/use-save-mass-setting';
import { massSettingSchema, type MassSettingFormInput } from '../schemas';
import type { MassSetting } from '../types';

type MassSettingFormProps = {
  // Messe chantée à modifier ; absente pour un ajout.
  massSetting?: MassSetting;
  // Enregistrement, porté par la fenêtre : elle ne se ferme pas tant qu'il est
  // en cours (voir `MassSettingFormDialog`).
  save: ReturnType<typeof useSaveMassSetting>;
  onClose: () => void;
};

function MassSettingForm({ massSetting, save, onClose }: MassSettingFormProps) {
  const form = useForm<MassSettingFormInput>({
    resolver: zodResolver(massSettingSchema),
    defaultValues: {
      name: massSetting?.name ?? '',
      composer: massSetting?.composer ?? '',
    },
  });
  const { errors } = form.formState;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // La fenêtre est rendue dans un portail : sans cet arrêt, l'envoi
    // remonterait l'arbre des composants jusqu'à un formulaire parent.
    event.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        {
          id: massSetting?.id,
          input: {
            name: values.name,
            composer: values.composer === '' ? null : values.composer,
          },
        },
        {
          onSuccess: () => {
            toast.success(
              massSetting ? 'Messe chantée modifiée.' : 'Messe chantée ajoutée.',
            );
            onClose();
          },
          // 422 (nom déjà pris) : sous le champ. Messe chantée supprimée
          // entre-temps (404) ou droit retiré (403) : notification.
          onError: (error) => {
            if (applyServerErrors(error, form.setError)) {
              return;
            }

            if (isNotFoundError(error)) {
              toast.error('Cette messe chantée n\'existe plus.');
              onClose();

              return;
            }

            toast.error(
              isForbiddenError(error)
                ? 'Vous n\'avez pas le droit de modifier les messes chantées.'
                : 'Impossible d\'enregistrer la messe chantée. Réessayez.',
            );
          },
        },
      ),
    )(event);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <DialogHeader className="gap-2">
        <DialogTitle className="text-2xl font-semibold md:text-3xl">
          {massSetting ? 'Modifier la messe chantée' : 'Nouvelle messe chantée'}
        </DialogTitle>
        <DialogDescription className="text-base">
          Les chants d'une messe chantée (Kyrie, Gloria, Sanctus…) s'y
          rattachent depuis leur formulaire.
        </DialogDescription>
      </DialogHeader>

      <FormField
        label="Nom"
        required
        autoComplete="off"
        maxLength={100}
        error={errors.name?.message}
        {...form.register('name')}
      />
      <FormField
        label="Compositeur"
        optional
        autoComplete="off"
        maxLength={255}
        error={errors.composer?.message}
        {...form.register('composer')}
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
        <ActionButton type="submit" loading={save.isPending} className="sm:w-auto">
          Enregistrer
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

type MassSettingFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Messe chantée à modifier ; absente pour un ajout.
  massSetting?: MassSetting;
};

// Fenêtre « Nouvelle messe chantée » ou « Modifier la messe chantée » (KAN-99,
// aucune maquette, sur le modèle de « Nouveau livret ») : nom et compositeur.
// Pendant l'envoi, la fenêtre ne se ferme pas.
export function MassSettingFormDialog({
  open,
  onOpenChange,
  massSetting,
}: MassSettingFormDialogProps) {
  const save = useSaveMassSetting();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !save.isPending) {
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent closeDisabled={save.isPending}>
        <MassSettingForm
          massSetting={massSetting}
          save={save}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
