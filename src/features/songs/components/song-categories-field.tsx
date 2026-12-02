import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { useController } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { FAMILY_TITLES, groupByFamily } from '../categories';
import { useSongCategories } from '../hooks/use-song-categories';
import { useSongForm } from '../hooks/use-song-form';
import { CategoryDot } from './category-dot';
import { CategoryFormDialog } from './category-form-dialog';

const CHIP = cn(
  'group/chip flex min-h-11 cursor-pointer items-center gap-2 rounded-full',
  'border bg-background px-4 text-base font-semibold transition-colors',
  'hover:bg-muted',
  'has-checked:border-primary has-checked:bg-primary',
  'has-checked:text-primary-foreground has-checked:hover:bg-primary/90',
  'has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
);

// Catégories du chant (KAN-95), rangées par famille : temps liturgiques,
// ordinaire de la liturgie, thèmes. Pastilles à cocher, plusieurs possibles
// dans chaque famille, avec la couleur de chaque catégorie. « Nouvelle
// catégorie » ouvre la fenêtre d'ajout : la catégorie créée est aussitôt
// cochée.
//
// Catégories indisponibles (chargement, erreur) : celles déjà choisies restent
// dans le formulaire et repartent avec l'enregistrement, même sans pastilles.
export function SongCategoriesField() {
  const { control, getValues } = useSongForm();
  const { field } = useController({ control, name: 'category_ids' });
  const categories = useSongCategories();
  const [dialogOpen, setDialogOpen] = useState(false);
  const selected = field.value;

  const toggle = (id: number) =>
    field.onChange(
      selected.includes(id)
        ? selected.filter((categoryId) => categoryId !== id)
        : [...selected, id],
    );

  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="mb-2 text-base font-semibold">
        Catégories
        <span className="font-normal text-muted-foreground"> (facultatif)</span>
      </legend>

      {categories.isPending ? (
        <p role="status" className="text-muted-foreground">
          Chargement des catégories…
        </p>
      ) : categories.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-destructive">
            Impossible de charger les catégories.
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl px-4 text-base font-semibold"
            onClick={() => void categories.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : (
        <>
          {groupByFamily(categories.data)
            .filter((group) => group.categories.length > 0)
            .map((group) => (
              <fieldset key={group.family} className="min-w-0 space-y-2">
                <legend className="mb-2 text-muted-foreground">
                  {FAMILY_TITLES[group.family]}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {group.categories.map((category) => (
                    <label key={category.id} className={CHIP}>
                      <input
                        type="checkbox"
                        name={field.name}
                        value={category.id}
                        checked={selected.includes(category.id)}
                        onChange={() => toggle(category.id)}
                        onBlur={field.onBlur}
                        className="sr-only"
                      />
                      <Check
                        aria-hidden
                        className="hidden size-4 group-has-[:checked]/chip:block"
                      />
                      <CategoryDot color={category.color} />
                      {category.name}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          <Button
            type="button"
            variant="outline"
            className="h-11 gap-2 rounded-full border-dashed px-4 text-base font-semibold text-link hover:text-link"
            onClick={() => setDialogOpen(true)}
          >
            <Plus aria-hidden className="size-5" />
            Nouvelle catégorie
          </Button>
        </>
      )}

      {/* La catégorie créée est ajoutée à la liste lue au moment de la réponse,
          pas à celle du rendu qui a ouvert la fenêtre (revue de KAN-23). */}
      <CategoryFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={(category) => {
          const current = getValues('category_ids');

          if (!current.includes(category.id)) {
            field.onChange([...current, category.id]);
          }
        }}
      />
    </fieldset>
  );
}
