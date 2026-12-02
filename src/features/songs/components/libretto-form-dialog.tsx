import { zodResolver } from '@hookform/resolvers/zod';
import { useId, type FormEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FieldLabel } from '@/components/common/field-label';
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

import { useSaveLibretto } from '../hooks/use-save-libretto';
import { librettoSchema, type LibrettoFormInput } from '../schemas';
import type { Libretto } from '../types';

// Couleur de départ du sélecteur pour un nouveau livret : une valeur, pas un
// style (le Bleu CFF de la charte), que l'admin change pour celle de la
// couverture.
const NEW_LIBRETTO_COLOR = '#3a6fc9';

type LibrettoFormProps = {
  // Livret à modifier ; absent pour un ajout.
  libretto?: Libretto;
  // Enregistrement, porté par la fenêtre : elle ne se ferme pas tant qu'il est
  // en cours (voir `LibrettoFormDialog`).
  save: ReturnType<typeof useSaveLibretto>;
  onClose: () => void;
};

function LibrettoForm({ libretto, save, onClose }: LibrettoFormProps) {
  const colorId = useId();
  const colorErrorId = `${colorId}-error`;
  const form = useForm<LibrettoFormInput>({
    resolver: zodResolver(librettoSchema),
    defaultValues: {
      name: libretto?.name ?? '',
      color: libretto?.color ?? NEW_LIBRETTO_COLOR,
    },
  });
  const { errors } = form.formState;
  const color = useWatch({ control: form.control, name: 'color' });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // La fenêtre est rendue dans un portail : sans cet arrêt, l'envoi
    // remonterait l'arbre des composants jusqu'à un formulaire parent.
    event.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        { id: libretto?.id, input: values },
        {
          onSuccess: () => {
            toast.success(libretto ? 'Livret modifié.' : 'Livret ajouté.');
            onClose();
          },
          // 422 (nom déjà pris) : sous le champ. Livret supprimé entre-temps
          // (404) ou droit retiré (403) : un nouvel essai échouerait pareil,
          // notification et fenêtre fermée.
          onError: (error) => {
            if (applyServerErrors(error, form.setError)) {
              return;
            }

            if (isNotFoundError(error)) {
              toast.error('Ce livret n\'existe plus.');
              onClose();

              return;
            }

            toast.error(
              isForbiddenError(error)
                ? 'Vous n\'avez pas le droit de modifier les livrets.'
                : 'Impossible d\'enregistrer le livret. Réessayez.',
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
          {libretto ? 'Modifier le livret' : 'Nouveau livret'}
        </DialogTitle>
        <DialogDescription className="text-base">
          Le nom et la couleur de la couverture s'affichent avec la page de
          chaque chant.
        </DialogDescription>
      </DialogHeader>

      <FormField
        label="Nom"
        required
        autoComplete="off"
        maxLength={50}
        error={errors.name?.message}
        {...form.register('name')}
      />

      {/* Sélecteur natif : toutes les couleurs, au format `#rrggbb` que le
          back attend ; la valeur est écrite à côté. */}
      <div className="space-y-2">
        <FieldLabel htmlFor={colorId} required>
          Couleur de la couverture
        </FieldLabel>
        <div className="flex items-center gap-3">
          <input
            id={colorId}
            type="color"
            aria-invalid={errors.color ? true : undefined}
            aria-describedby={errors.color ? colorErrorId : undefined}
            className="h-12 w-16 shrink-0 cursor-pointer rounded-xl border border-input bg-background p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            {...form.register('color')}
          />
          <span className="text-base text-muted-foreground tabular-nums">
            {color.toLowerCase()}
          </span>
        </div>
        {errors.color ? (
          <p id={colorErrorId} role="alert" className="text-sm text-destructive">
            {errors.color.message}
          </p>
        ) : null}
      </div>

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

type LibrettoFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Livret à modifier ; absent pour un ajout.
  libretto?: Libretto;
};

// Fenêtre « Nouveau livret » ou « Modifier le livret » (KAN-96, aucune
// maquette, sur le modèle de « Nouvelle catégorie ») : nom et couleur de la
// couverture. Feuille en bas sur mobile, fenêtre centrée dès `md`. Le
// formulaire est démonté à la fermeture : il repart des valeurs du livret à
// chaque ouverture. Pendant l'envoi, la fenêtre ne se ferme pas (Échap, clic à
// côté, croix et « Annuler » désactivés) : démonté, le formulaire perdrait la
// réponse.
export function LibrettoFormDialog({
  open,
  onOpenChange,
  libretto,
}: LibrettoFormDialogProps) {
  const save = useSaveLibretto();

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
        <LibrettoForm
          libretto={libretto}
          save={save}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
