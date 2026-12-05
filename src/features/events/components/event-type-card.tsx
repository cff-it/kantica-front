import { Trash2 } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { useEventTypesForm } from '../hooks/use-event-types-form';
import { isRehearsalType } from '../utils';

const CHECK_CLASS =
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg text-base has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-disabled:cursor-not-allowed has-disabled:opacity-60';

type EventTypeCardProps = {
  // Clé de la carte (`useFieldArray`) : le focus la retrouve après un retrait.
  fieldKey: string;
  index: number;
  handle: ReactNode;
  arrows: ReactNode;
  onRemove: (index: number) => void;
};

// Carte d'un type d'événement (KAN-117) : poignée, couleur, nom, flèches, puis
// « Masqué » (plus proposé pour un nouvel événement ; ses événements le
// gardent). La répétition ne se masque pas : le Top 7 la compte. Un type
// enregistré ne se supprime pas (il se masque) ; seul un type ajouté et pas
// encore enregistré se retire.
export function EventTypeCard({
  fieldKey,
  index,
  handle,
  arrows,
  onRemove,
}: EventTypeCardProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useEventTypesForm();
  const type = useWatch({ control, name: `types.${index}` });
  const ids = useId();
  const nameError = errors.types?.[index]?.name?.message;
  const colorError = errors.types?.[index]?.color?.message;
  const hiddenError = errors.types?.[index]?.hidden?.message;
  const name = type?.name?.trim() || 'Nouveau type';
  const rehearsal = type ? isRehearsalType(type) : false;
  const saved = type?.type_id !== undefined;

  return (
    <div
      role="group"
      aria-label={name}
      data-type-key={fieldKey}
      // Grille : poignée, couleur et nom en haut ; dès `lg`, les flèches au
      // bout de cette ligne. Sous `lg`, elles passent sous la poignée, devant
      // « Masqué » : le nom garde la largeur de la carte (114 px sinon sur
      // 390 px), et l'ordre du clavier suit celui de l'écran.
      className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-start gap-x-2 gap-y-3 lg:grid-cols-[auto_auto_minmax(0,1fr)_auto]"
    >
      <div className="col-start-1 row-start-1">{handle}</div>
      <div className="col-start-2 row-start-1">
        <label htmlFor={`${ids}-color`} className="sr-only">
          {`Couleur de « ${name} »`}
        </label>
        {/* Sélecteur natif : toutes les couleurs, au format `#rrggbb` que
            le back attend (une donnée de la chorale, pas un style). */}
        <input
          id={`${ids}-color`}
          type="color"
          aria-invalid={colorError ? true : undefined}
          aria-describedby={colorError ? `${ids}-color-error` : undefined}
          className="h-12 w-14 cursor-pointer rounded-xl border border-input bg-background p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          {...register(`types.${index}.color`)}
        />
      </div>
      <div className="col-start-3 row-start-1 min-w-0 space-y-1">
        <label htmlFor={`${ids}-name`} className="sr-only">
          {`Nom du type ${index + 1}`}
        </label>
        <Input
          id={`${ids}-name`}
          data-type-name
          placeholder="Nom du type (Concert, Sortie…)"
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? `${ids}-name-error` : undefined}
          className="h-12 rounded-xl px-4 text-base md:text-base"
          {...register(`types.${index}.name`)}
        />
        {nameError ? (
          <p
            id={`${ids}-name-error`}
            role="alert"
            className="text-sm text-destructive"
          >
            {nameError}
          </p>
        ) : null}
        {colorError ? (
          <p
            id={`${ids}-color-error`}
            role="alert"
            className="text-sm text-destructive"
          >
            {colorError}
          </p>
        ) : null}
      </div>
      <div className="col-span-2 col-start-1 row-start-2 flex lg:col-span-1 lg:col-start-4 lg:row-start-1">
        {arrows}
      </div>
      <div className="col-start-3 row-start-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 lg:col-span-4 lg:col-start-1">
        <div className="space-y-1">
          <label className={CHECK_CLASS}>
            <input
              type="checkbox"
              disabled={rehearsal}
              aria-describedby={rehearsal ? `${ids}-hidden-hint` : undefined}
              className="size-5 accent-primary"
              {...register(`types.${index}.hidden`)}
            />
            Masqué
          </label>
          {rehearsal ? (
            <p id={`${ids}-hidden-hint`} className="text-sm text-muted-foreground">
              La répétition ne se masque pas : le Top 7 la compte.
            </p>
          ) : null}
          {hiddenError ? (
            <p role="alert" className="text-sm text-destructive">
              {hiddenError}
            </p>
          ) : null}
        </div>
        {saved ? null : (
          <Button
            type="button"
            variant="ghost"
            onClick={() => onRemove(index)}
            className="-ml-3 h-11 w-fit gap-2 rounded-xl px-3 text-base font-semibold text-destructive hover:text-destructive"
          >
            <Trash2 aria-hidden className="size-5" />
            Retirer
            <span className="sr-only"> « {name} »</span>
          </Button>
        )}
      </div>
    </div>
  );
}
