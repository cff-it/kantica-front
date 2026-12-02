import { Trash2 } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { SongCategory } from '@/features/songs';

import { MASS_ELEMENT_KIND_OPTIONS, isSongKind } from '../elements';
import { useStructureForm } from '../hooks/use-structure-form';
import { MASS_READING_OPTIONS } from '../readings';
import type { MassElementKind } from '../types';
import { PartIcon } from './part-icon';

const SELECT_CLASS =
  'h-12 w-full cursor-pointer rounded-xl border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 dark:scheme-dark';

const CHECK_CLASS =
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg text-base has-focus-visible:ring-3 has-focus-visible:ring-ring/50';

type MassStructureElementCardProps = {
  // Clé de la carte (`useFieldArray`) : le focus la retrouve après un retrait.
  fieldKey: string;
  index: number;
  // Catégories de l'ordinaire de la liturgie (KAN-95), pour un élément chanté.
  categories: SongCategory[];
  handle: ReactNode;
  arrows: ReactNode;
  onRemove: (index: number) => void;
};

// Carte d'un élément de la structure des messes (KAN-107) : poignée, pictogramme
// du type, libellé, flèches ; type et catégorie de l'ordinaire (pour un élément
// qui accepte un chant) ; « Dimanche seulement », et ce que l'élément accepte en
// plus de son contenu : un chant pour un élément non chanté (psaume, prière
// universelle), un texte pour un chant (Credo, Pater récités) ; la lecture du
// jour qu'il reçoit de l'AELF (KAN-109) ; « Retirer ».
export function MassStructureElementCard({
  fieldKey,
  index,
  categories,
  handle,
  arrows,
  onRemove,
}: MassStructureElementCardProps) {
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useStructureForm();
  const element = useWatch({ control, name: `elements.${index}` });
  const ids = useId();
  const labelError = errors.elements?.[index]?.label?.message;
  const readingError = errors.elements?.[index]?.reading?.message;
  const song = isSongKind(element?.kind ?? 'chant');
  const acceptsSong = song || Boolean(element?.allows_song);
  const name = element?.label?.trim() || 'Nouvel élément';

  return (
    <div
      role="group"
      aria-label={name}
      data-element-key={fieldKey}
      className="flex flex-col gap-3"
    >
      <div className="flex items-start gap-2">
        {handle}
        <span className="pt-2">
          <PartIcon kind={element?.kind ?? 'chant'} filled />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <label htmlFor={`${ids}-label`} className="sr-only">
            Libellé de l'élément {index + 1}
          </label>
          <Input
            id={`${ids}-label`}
            data-element-label
            placeholder="Libellé (Chant d'entrée, 1re lecture…)"
            aria-invalid={labelError ? true : undefined}
            aria-describedby={labelError ? `${ids}-label-error` : undefined}
            className="h-12 rounded-xl px-4 text-base md:text-base"
            {...register(`elements.${index}.label`)}
          />
          {labelError ? (
            <p id={`${ids}-label-error`} role="alert" className="text-sm text-destructive">
              {labelError}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0">{arrows}</div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${ids}-kind`} className="text-sm font-semibold">
            Type
          </label>
          <select
            id={`${ids}-kind`}
            className={SELECT_CLASS}
            {...register(`elements.${index}.kind`, {
              // Un autre type repart de ce qu'il accepte par défaut : un chant,
              // un chant ; un autre élément, un texte (sinon « Avec un chant »
              // resterait coché sur un chant changé en annonce).
              onChange: (event: { target: { value: string } }) => {
                const isSong = isSongKind(event.target.value as MassElementKind);

                setValue(`elements.${index}.allows_song`, isSong, { shouldDirty: true });
                setValue(`elements.${index}.allows_text`, !isSong, { shouldDirty: true });
              },
            })}
          >
            {MASS_ELEMENT_KIND_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        {acceptsSong ? (
          <div className="space-y-1.5">
            <label htmlFor={`${ids}-category`} className="text-sm font-semibold">
              Catégorie des chants{' '}
              <span className="font-normal text-muted-foreground">(facultatif)</span>
            </label>
            <select
              id={`${ids}-category`}
              className={SELECT_CLASS}
              {...register(`elements.${index}.category_id`)}
            >
              <option value="">Aucune</option>
              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="space-y-1.5">
          <label htmlFor={`${ids}-reading`} className="text-sm font-semibold">
            Lecture du jour (AELF){' '}
            <span className="font-normal text-muted-foreground">(facultatif)</span>
          </label>
          <select
            id={`${ids}-reading`}
            className={SELECT_CLASS}
            aria-invalid={readingError ? true : undefined}
            aria-describedby={readingError ? `${ids}-reading-error` : undefined}
            {...register(`elements.${index}.reading`)}
          >
            <option value="">Aucune</option>
            {MASS_READING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {readingError ? (
            <p id={`${ids}-reading-error`} role="alert" className="text-sm text-destructive">
              {readingError}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-6">
        <label className={CHECK_CLASS}>
          <input
            type="checkbox"
            className="size-5 accent-primary"
            {...register(`elements.${index}.sunday_only`)}
          />
          Dimanche seulement
        </label>
        {song ? (
          <label className={CHECK_CLASS}>
            <input
              type="checkbox"
              className="size-5 accent-primary"
              {...register(`elements.${index}.allows_text`)}
            />
            Peut aussi être récité (texte)
          </label>
        ) : (
          <label className={CHECK_CLASS}>
            <input
              type="checkbox"
              className="size-5 accent-primary"
              {...register(`elements.${index}.allows_song`)}
            />
            Avec un chant (refrain)
          </label>
        )}
      </div>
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
    </div>
  );
}
