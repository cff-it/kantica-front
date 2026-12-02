import { zodResolver } from '@hookform/resolvers/zod';
import { useId, type FormEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FieldLabel } from '@/components/common/field-label';
import { FormField } from '@/components/common/form-field';
import { SegmentedControl } from '@/components/common/segmented-control';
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

import { EDITABLE_FAMILY_OPTIONS } from '../categories';
import { useSaveSongCategory } from '../hooks/use-save-song-category';
import { songCategorySchema, type SongCategoryFormInput } from '../schemas';
import type { EditableSongCategoryFamily, SongCategory } from '../types';
import { getCategoryRefusal } from '../utils';

// Couleur de départ du sélecteur pour une nouvelle catégorie : une valeur, pas
// un style (le Bleu CFF de la charte), que l'admin change à son gré.
const NEW_CATEGORY_COLOR = '#3a6fc9';

type CategoryFormProps = {
  // Catégorie à modifier (ordinaire ou thème) ; absente pour un ajout.
  category?: SongCategory;
  defaultFamily: EditableSongCategoryFamily;
  // Enregistrement, porté par la fenêtre : elle ne se ferme pas tant qu'il est
  // en cours (voir `CategoryFormDialog`).
  save: ReturnType<typeof useSaveSongCategory>;
  onSaved?: (category: SongCategory) => void;
  onClose: () => void;
};

function CategoryForm({
  category,
  defaultFamily,
  save,
  onSaved,
  onClose,
}: CategoryFormProps) {
  const colorId = useId();
  const familyId = useId();
  const colorErrorId = `${colorId}-error`;
  const form = useForm<SongCategoryFormInput>({
    resolver: zodResolver(songCategorySchema),
    defaultValues: {
      name: category?.name ?? '',
      color: category?.color ?? NEW_CATEGORY_COLOR,
      family:
        category && category.family !== 'season'
          ? category.family
          : defaultFamily,
    },
  });
  const { errors } = form.formState;
  const color = useWatch({ control: form.control, name: 'color' });
  const family = useWatch({ control: form.control, name: 'family' });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // La fenêtre est rendue dans un portail, mais les événements React
    // remontent l'arbre des composants : sans cet arrêt, l'envoi enregistrerait
    // aussi le formulaire du chant depuis lequel elle s'ouvre.
    event.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        { id: category?.id, input: values },
        {
          onSuccess: (saved) => {
            toast.success(category ? 'Catégorie modifiée.' : 'Catégorie ajoutée.');
            onSaved?.(saved);
            onClose();
          },
          // 422 sur la catégorie elle-même (un temps liturgique) : notification ;
          // autre 422 (nom déjà pris dans la famille) : sous le champ. 403 et
          // autres : notification.
          onError: (error) => {
            const refusal = getCategoryRefusal(error);

            if (refusal) {
              toast.error(refusal);

              return;
            }

            if (applyServerErrors(error, form.setError)) {
              return;
            }

            toast.error(
              isForbiddenError(error)
                ? 'Vous n\'avez pas le droit de modifier les catégories.'
                : 'Impossible d\'enregistrer la catégorie. Réessayez.',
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
          {category ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
        </DialogTitle>
        <DialogDescription className="text-base">
          Le nom et la couleur s'affichent sur les chants et dans les filtres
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

      {/* Famille : l'ordinaire de la liturgie (Kyrie, Communion…) ou un thème
          (Marial…). Changer de famille reclasse la catégorie avec ses chants ;
          les temps liturgiques forment une liste fixe. */}
      <div className="space-y-2">
        {/* Texte visible seulement : le groupe de boutons radio porte sa
            propre légende (« Famille »), qu'un lecteur d'écran annonce ; un
            `label` ne peut viser que des champs (revue de la PR). */}
        <p aria-hidden className="text-base font-semibold">
          Famille<span className="text-destructive"> *</span>
        </p>
        <div>
          <SegmentedControl
            name={`${familyId}-family`}
            legend="Famille"
            options={EDITABLE_FAMILY_OPTIONS}
            value={family}
            onChange={(value) =>
              form.setValue('family', value, {
                shouldDirty: true,
                shouldValidate: form.formState.isSubmitted,
              })
            }
          />
        </div>
        {errors.family ? (
          <p role="alert" className="text-sm text-destructive">
            {errors.family.message}
          </p>
        ) : null}
      </div>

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

type CategoryFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Catégorie à modifier ; absente pour un ajout.
  category?: SongCategory;
  // Famille proposée pour un ajout (bouton « Ajouter » d'une famille).
  defaultFamily?: EditableSongCategoryFamily;
  // Appelé avec la catégorie enregistrée (ajoutée ou modifiée) renvoyée par le
  // back.
  onSaved?: (category: SongCategory) => void;
};

// Fenêtre « Nouvelle catégorie » ou « Modifier la catégorie » (KAN-95, aucune
// maquette) : nom, famille (ordinaire de la liturgie ou thème) et couleur.
// Feuille en bas sur mobile, fenêtre centrée dès `md`, comme les autres
// feuilles (`SheetDialogContent`). Ouverte par l'écran « Catégories » et par
// « Nouvelle catégorie » du formulaire d'un chant. Le formulaire est démonté à
// la fermeture : il repart des valeurs de la catégorie à chaque ouverture.
// Pendant l'envoi, la fenêtre ne se ferme pas (Échap, clic à côté, croix et
// « Annuler » désactivés), comme « Nouvelle messe » : démonté, le formulaire
// perdrait la réponse, donc la notification, la coche de la catégorie créée
// dans le formulaire du chant ou l'erreur 422 (revue de la PR).
export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  defaultFamily = 'theme',
  onSaved,
}: CategoryFormDialogProps) {
  const save = useSaveSongCategory();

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
        <CategoryForm
          category={category}
          defaultFamily={defaultFamily}
          save={save}
          onSaved={onSaved}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
