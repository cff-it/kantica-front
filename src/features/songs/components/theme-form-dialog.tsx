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
import { isForbiddenError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import { useSaveLiturgicalTheme } from '../hooks/use-save-liturgical-theme';
import {
  liturgicalThemeSchema,
  type LiturgicalThemeFormInput,
} from '../schemas';
import type { LiturgicalTheme } from '../types';

// Couleur de départ du sélecteur pour un nouveau thème : une valeur, pas un
// style (le Bleu CFF de la charte), que l'admin change à son gré.
const NEW_THEME_COLOR = '#3a6fc9';

type ThemeFormProps = {
  theme?: LiturgicalTheme;
  onSaved?: (theme: LiturgicalTheme) => void;
  onClose: () => void;
};

function ThemeForm({ theme, onSaved, onClose }: ThemeFormProps) {
  const colorId = useId();
  const colorErrorId = `${colorId}-error`;
  const save = useSaveLiturgicalTheme();
  const form = useForm<LiturgicalThemeFormInput>({
    resolver: zodResolver(liturgicalThemeSchema),
    defaultValues: {
      name: theme?.name ?? '',
      color: theme?.color ?? NEW_THEME_COLOR,
    },
  });
  const { errors } = form.formState;
  const color = useWatch({ control: form.control, name: 'color' });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // La fenêtre est rendue dans un portail, mais les événements React
    // remontent l'arbre des composants : sans cet arrêt, l'envoi enregistrerait
    // aussi le formulaire du cantique depuis lequel elle s'ouvre.
    event.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        { id: theme?.id, input: values },
        {
          onSuccess: (saved) => {
            toast.success(theme ? 'Thème modifié.' : 'Thème ajouté.');
            onSaved?.(saved);
            onClose();
          },
          // 422 (nom déjà pris) : sous le champ. 403 et autres : notification.
          onError: (error) => {
            if (applyServerErrors(error, form.setError)) {
              return;
            }

            toast.error(
              isForbiddenError(error)
                ? 'Vous n\'avez pas le droit de modifier les thèmes.'
                : 'Impossible d\'enregistrer le thème. Réessayez.',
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
          {theme ? 'Modifier le thème' : 'Nouveau thème'}
        </DialogTitle>
        <DialogDescription className="text-base">
          Le nom et la couleur s'affichent sur les cantiques et dans les filtres
          du répertoire.
        </DialogDescription>
      </DialogHeader>

      <FormField
        label="Nom"
        required
        autoComplete="off"
        error={errors.name?.message}
        {...form.register('name')}
      />

      {/* Sélecteur natif : toutes les couleurs, au format `#rrggbb` que le
          back attend ; la valeur est écrite à côté. */}
      <div className="space-y-2">
        <FieldLabel htmlFor={colorId} required>
          Couleur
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

type ThemeFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Thème à modifier ; absent pour un ajout.
  theme?: LiturgicalTheme;
  // Appelé avec le thème enregistré (ajouté ou modifié) renvoyé par le back.
  onSaved?: (theme: LiturgicalTheme) => void;
};

// Fenêtre « Nouveau thème » ou « Modifier le thème » (KAN-23, aucune maquette) :
// nom et couleur libre. Feuille en bas sur mobile, fenêtre centrée dès `md`,
// comme les autres feuilles (`SheetDialogContent`). Ouverte par l'écran
// « Thèmes » et par « Nouveau thème » du formulaire d'un cantique. Le formulaire
// est démonté à la fermeture : il repart des valeurs du thème à chaque
// ouverture.
export function ThemeFormDialog({
  open,
  onOpenChange,
  theme,
  onSaved,
}: ThemeFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetDialogContent>
        <ThemeForm
          theme={theme}
          onSaved={onSaved}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
