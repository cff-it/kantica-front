import { useId, useState, type ChangeEvent } from 'react';
import { Controller, type UseFormReturn } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import type { MassFormInput } from '../schemas';
import {
  getLiturgicalCycle,
  getNextSunday,
  getSundayMassSuggestion,
} from '../utils';
import { CyclePicker } from './cycle-picker';

type MassFieldsProps = {
  form: UseFormReturn<MassFormInput>;
  // Envoi en cours : la date, l'heure et le nom passent en lecture seule (ils
  // gardent le focus), le cycle et la case sont désactivés (revue de la PR).
  disabled: boolean;
  // Focus sur le nom à l'ouverture (en web seulement : sur un téléphone, le
  // clavier cacherait la date, le cycle et le bouton).
  autoFocusName: boolean;
  // Cycle en boutons d'une ligne sous `lg` (maquette mobile de la duplication).
  compactCycle?: boolean;
  // Phrase sous « Messe dominicale » : à la création, les éléments du dimanche
  // qu'elle ajoute ; à la duplication, le rappel que les éléments sont ceux de
  // la messe copiée.
  sundayHint?: string | null;
  // Phrase sous le nom liturgique (KAN-109 : nom proposé par l'AELF).
  nameHint?: string | null;
  className?: string;
};

// Champs d'une messe, communs à « Nouvelle messe » (KAN-21) et à « Dupliquer
// la messe » (KAN-24) : date (sélecteur natif, bornes du back) et « Dimanche
// prochain », heure et « Messe dominicale » (KAN-106), nom liturgique et cycle.
// Changer la date ou l'heure coche le cycle et la case proposés pour elles tant
// que le cycle et la case sont ceux proposés : un choix fait à la main est gardé.
//
// Une seule colonne sous `lg` ; dès `lg`, la date et l'heure sur une ligne,
// puis la case, le nom et le cycle sur toute la largeur. L'ordre du focus suit
// celui de l'écran.
export function MassFields({
  form,
  disabled,
  autoFocusName,
  compactCycle = false,
  sundayHint,
  nameHint,
  className,
}: MassFieldsProps) {
  const { errors } = form.formState;
  const hintId = useId();
  const [suggestedCycle, setSuggestedCycle] = useState(() =>
    form.getValues('prayer_cycle'),
  );
  const [suggestedSunday, setSuggestedSunday] = useState(() =>
    form.getValues('is_sunday_mass'),
  );

  const suggest = (date: string, time: string) => {
    const cycle = getLiturgicalCycle(date);

    if (cycle) {
      if (form.getValues('prayer_cycle') === suggestedCycle) {
        form.setValue('prayer_cycle', cycle, { shouldDirty: true });
      }

      setSuggestedCycle(cycle);
    }

    const sunday = getSundayMassSuggestion(date, time);

    if (sunday !== null) {
      if (form.getValues('is_sunday_mass') === suggestedSunday) {
        form.setValue('is_sunday_mass', sunday, { shouldDirty: true });
      }

      setSuggestedSunday(sunday);
    }
  };

  const changeDate = (event: ChangeEvent<HTMLInputElement>) =>
    suggest(event.target.value, form.getValues('time'));

  const changeTime = (event: ChangeEvent<HTMLInputElement>) =>
    suggest(form.getValues('date'), event.target.value);

  // « Dimanche prochain » : la date d'un geste, comme si elle avait été choisie
  // dans le sélecteur (cycle et case suivent).
  const chooseNextSunday = () => {
    const date = getNextSunday();

    form.setValue('date', date, { shouldDirty: true, shouldValidate: true });
    suggest(date, form.getValues('time'));
  };

  return (
    <div
      className={cn(
        'grid gap-5 lg:grid-cols-2 lg:gap-x-3 lg:gap-y-4',
        className,
      )}
    >
      <FormField
        label="Date"
        type="date"
        min="2000-01-01"
        max="2100-12-31"
        aria-required
        readOnly={disabled}
        className="dark:scheme-dark"
        error={errors.date?.message}
        labelAction={
          <Button
            type="button"
            variant="link"
            onClick={chooseNextSunday}
            disabled={disabled}
            className="-my-2.5 h-11 px-0 text-base font-semibold text-link"
          >
            Dimanche prochain
          </Button>
        }
        {...form.register('date', { onChange: changeDate })}
      />
      <FormField
        label="Heure"
        optional
        type="time"
        step={60}
        readOnly={disabled}
        className="dark:scheme-dark"
        error={errors.time?.message}
        {...form.register('time', { onChange: changeTime })}
      />
      <div className="lg:col-span-2">
        <Controller
          control={form.control}
          name="is_sunday_mass"
          render={({ field }) => (
            <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 rounded-lg text-base font-semibold has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-disabled:cursor-default">
              <input
                ref={field.ref}
                type="checkbox"
                name={field.name}
                checked={field.value}
                onChange={(event) => field.onChange(event.target.checked)}
                onBlur={field.onBlur}
                disabled={disabled}
                aria-describedby={sundayHint ? hintId : undefined}
                className="size-5 accent-primary"
              />
              Messe dominicale
            </label>
          )}
        />
        {sundayHint ? (
          <p id={hintId} className="pl-8 text-sm text-muted-foreground">
            {sundayHint}
          </p>
        ) : null}
      </div>
      <div className="lg:col-span-2">
        <FormField
          label="Nom liturgique"
          autoComplete="off"
          autoFocus={autoFocusName}
          aria-required
          readOnly={disabled}
          placeholder="Ex. 1er dimanche de l'Avent"
          error={errors.liturgical_name?.message}
          hint={
            nameHint ? (
              <p className="text-sm text-muted-foreground">{nameHint}</p>
            ) : undefined
          }
          {...form.register('liturgical_name')}
        />
      </div>
      <Controller
        control={form.control}
        name="prayer_cycle"
        render={({ field }) => (
          <CyclePicker
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            disabled={disabled}
            compact={compactCycle}
            error={errors.prayer_cycle?.message}
            className="lg:col-span-2"
          />
        )}
      />
    </div>
  );
}
