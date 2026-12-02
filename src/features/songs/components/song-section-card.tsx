import { useId, type ReactNode } from 'react';
import { useFormState, useWatch } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { FormTextarea } from '@/components/common/form-textarea';
import { SegmentedControl } from '@/components/common/segmented-control';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { useSongForm } from '../hooks/use-song-form';
import { SECTION_TYPE_OPTIONS, parseSectionNumber } from '../sections';
import { DeleteSectionDialog } from './delete-section-dialog';

type SongSectionCardProps = {
  // Clé de la strophe dans la liste (`useFieldArray`) : elle suit la carte
  // quand on la déplace.
  fieldKey: string;
  index: number;
  // Titre de la carte (« Couplet 2 », « Refrain », « Refrain 2 », « Pont »),
  // calculé par l'éditeur sur toute la liste (`getSectionTitles`).
  title: string;
  // Numéro affiché (saisi ou automatique, `getDisplayNumbers`) : écrit en gris
  // dans le champ « Numéro » quand il est vide, c'est alors le numéro
  // automatique. `null` sans numéro (refrain unique, strophe « autre »).
  displayNumber: number | null;
  // Identifiant du `<datalist>` des libellés déjà utilisés, posé par l'éditeur.
  labelListId: string;
  // Poignée de glisser-déposer et flèches « Monter » et « Descendre » de la
  // liste triable commune (KAN-93).
  handle: ReactNode;
  arrows: ReactNode;
  onRemove: (index: number) => void;
};

// Carte d'une strophe (KAN-97), posée dans un élément de la liste triable
// commune : poignée, titre parlant (« Couplet 2 » : plus de pastille de rang),
// flèches, type Couplet / Refrain / Autre, libellé d'une strophe « autre »
// (« Pont », « Coda », proposé parmi ceux déjà utilisés), texte, numéro et
// « Supprimer ». Le refrain est mis en valeur (titre bleu, fond bleu clair,
// texte en gras). Le numéro est facultatif : vide, le numéro automatique s'y
// lit en gris ; saisi, il l'emporte et reste attaché à la strophe quand elle
// est déplacée (le back le garde tel quel). « Supprimer » est sous le texte :
// trois boutons de 44 px de plus ne tiendraient pas dans l'en-tête à 390 px.
export function SongSectionCard({
  fieldKey,
  index,
  title,
  displayNumber,
  labelListId,
  handle,
  arrows,
  onRemove,
}: SongSectionCardProps) {
  const { control, register, setValue } = useSongForm();
  const type = useWatch({ control, name: `sections.${index}.type` });
  const { errors } = useFormState({
    control,
    name: [
      `sections.${index}.text`,
      `sections.${index}.number`,
      `sections.${index}.label`,
    ],
  });
  // Saisie du champ « Numéro » : vide (`null`), le numéro automatique s'y lit
  // en gris et il est annoncé aux lecteurs d'écran (revue de la PR).
  const enteredNumber = useWatch({ control, name: `sections.${index}.number` });
  const titleId = useId();
  const isChorus = type === 'refrain';
  const sectionErrors = errors.sections?.[index];
  const numberError = sectionErrors?.number?.message;
  const numberErrorId = `${fieldKey}-number-error`;
  const autoNumberId = `${fieldKey}-number-auto`;
  const autoNumber =
    enteredNumber === null && displayNumber !== null ? displayNumber : null;
  const numberDescription =
    [
      numberError ? numberErrorId : null,
      autoNumber === null ? null : autoNumberId,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    // `data-section-key` : l'éditeur y retrouve la carte pour lui rendre le
    // focus après une suppression. Le groupe porte le titre : chaque champ de
    // la carte est annoncé avec lui.
    <div data-section-key={fieldKey} role="group" aria-labelledby={titleId}>
      <div className="flex items-center gap-1">
        {handle}
        {/* `lining-nums` : Cormorant Garamond dessine par défaut des chiffres
            elzéviriens (« Couplet 1 » se lirait « Couplet ı »). */}
        <h3
          id={titleId}
          className={cn(
            'min-w-0 flex-1 px-1 text-xl font-semibold lining-nums wrap-anywhere',
            isChorus && 'text-chorus-label',
          )}
        >
          {title}
        </h3>
        <div className="flex shrink-0">{arrows}</div>
      </div>
      <SegmentedControl
        name={`${fieldKey}-type`}
        legend={`Type de « ${title} »`}
        options={SECTION_TYPE_OPTIONS}
        value={type}
        onChange={(value) =>
          setValue(`sections.${index}.type`, value, {
            shouldDirty: true,
            shouldTouch: true,
          })
        }
        className="mt-2"
      />
      {type === 'autre' ? (
        <div className="mt-3">
          <FormField
            label="Libellé"
            list={labelListId}
            // Même borne que le back (50 caractères) : le titre de la carte
            // et les annonces reprennent ce libellé (revue de la PR).
            maxLength={50}
            autoComplete="off"
            placeholder="Pont, Coda, Antienne…"
            error={sectionErrors?.label?.message}
            {...register(`sections.${index}.label`)}
          />
        </div>
      ) : null}
      <div className="mt-3">
        <FormTextarea
          label={`Texte de « ${title} »`}
          hideLabel
          rows={5}
          error={sectionErrors?.text?.message}
          className={cn(
            'min-h-32',
            isChorus &&
              'border-primary/30 bg-secondary font-semibold dark:bg-secondary',
          )}
          {...register(`sections.${index}.text`)}
        />
      </div>
      <div className="mt-1 flex items-start justify-between gap-3">
        <div>
          <label className="flex items-center gap-2 text-base text-muted-foreground">
            <span>Numéro</span>
            <Input
              inputMode="numeric"
              autoComplete="off"
              placeholder={
                autoNumber === null ? undefined : String(autoNumber)
              }
              aria-label={`Numéro de « ${title} » (facultatif)`}
              aria-invalid={numberError ? true : undefined}
              aria-describedby={numberDescription}
              className="h-11 w-20 rounded-xl px-3 text-center text-base md:text-base"
              {...register(`sections.${index}.number`, {
                setValueAs: parseSectionNumber,
              })}
            />
          </label>
          {/* Le numéro en gris n'est qu'une indication (`placeholder`) : un
              lecteur d'écran l'entend comme numéro automatique. */}
          {autoNumber === null ? null : (
            <span id={autoNumberId} className="sr-only">
              {`Numéro automatique : ${autoNumber}.`}
            </span>
          )}
          {numberError ? (
            <p
              id={numberErrorId}
              role="alert"
              className="mt-1 text-sm text-destructive"
            >
              {numberError}
            </p>
          ) : null}
        </div>
        <DeleteSectionDialog
          title={title}
          onConfirm={() => onRemove(index)}
        />
      </div>
    </div>
  );
}
