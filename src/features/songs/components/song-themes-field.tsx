import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { useController } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useLiturgicalThemes } from '../hooks/use-liturgical-themes';
import { useSongForm } from '../hooks/use-song-form';
import { ThemeDot } from './theme-dot';
import { ThemeFormDialog } from './theme-form-dialog';

const CHIP = cn(
  'group/chip flex min-h-11 cursor-pointer items-center gap-2 rounded-full',
  'border bg-background px-4 text-base font-semibold transition-colors',
  'hover:bg-muted',
  'has-checked:border-primary has-checked:bg-primary',
  'has-checked:text-primary-foreground has-checked:hover:bg-primary/90',
  'has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
);

// Thèmes liturgiques du cantique (KAN-23). La maquette d'édition montre une
// liste déroulante à choix unique ; un cantique pouvant avoir plusieurs thèmes
// (décision du 30 novembre 2026), ce sont des pastilles à cocher, comme
// `ChoiceChips`, avec la couleur de chaque thème. « Nouveau thème » ouvre la
// fenêtre d'ajout : le thème créé est aussitôt coché.
//
// Thèmes indisponibles (chargement, erreur) : les thèmes déjà choisis restent
// dans le formulaire et repartent avec l'enregistrement, même sans pastilles.
export function SongThemesField() {
  const { control, getValues } = useSongForm();
  const { field } = useController({ control, name: 'theme_ids' });
  const themes = useLiturgicalThemes();
  const [dialogOpen, setDialogOpen] = useState(false);
  const selected = field.value;

  const toggle = (id: number) =>
    field.onChange(
      selected.includes(id)
        ? selected.filter((themeId) => themeId !== id)
        : [...selected, id],
    );

  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="mb-2 text-base font-semibold">
        Thèmes liturgiques
        <span className="font-normal text-muted-foreground"> (facultatif)</span>
      </legend>

      {themes.isPending ? (
        <p role="status" className="text-muted-foreground">
          Chargement des thèmes…
        </p>
      ) : themes.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-destructive">Impossible de charger les thèmes.</p>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl px-4 text-base font-semibold"
            onClick={() => void themes.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {themes.data.map((theme) => (
            <label key={theme.id} className={CHIP}>
              <input
                type="checkbox"
                name={field.name}
                value={theme.id}
                checked={selected.includes(theme.id)}
                onChange={() => toggle(theme.id)}
                onBlur={field.onBlur}
                className="sr-only"
              />
              <Check
                aria-hidden
                className="hidden size-4 group-has-[:checked]/chip:block"
              />
              <ThemeDot color={theme.color} />
              {theme.name}
            </label>
          ))}
          <Button
            type="button"
            variant="outline"
            className="h-11 gap-2 rounded-full border-dashed px-4 text-base font-semibold text-link hover:text-link"
            onClick={() => setDialogOpen(true)}
          >
            <Plus aria-hidden className="size-5" />
            Nouveau thème
          </Button>
        </div>
      )}

      {/* Le thème créé est ajouté à la liste lue au moment de la réponse, pas à
          celle du rendu qui a ouvert la fenêtre (revue de la PR). */}
      <ThemeFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={(theme) => {
          const current = getValues('theme_ids');

          if (!current.includes(theme.id)) {
            field.onChange([...current, theme.id]);
          }
        }}
      />
    </fieldset>
  );
}
