import { useState, type ChangeEvent } from 'react';
import { Controller, type UseFormReturn } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { cn } from '@/lib/utils';

import type { MassFormInput } from '../schemas';
import { getLiturgicalCycle } from '../utils';
import { CyclePicker } from './cycle-picker';

type MassFieldsProps = {
  form: UseFormReturn<MassFormInput>;
  // Envoi en cours : la date et le nom passent en lecture seule (ils gardent le
  // focus), le cycle est désactivé (revue de la PR).
  disabled: boolean;
  // Focus sur le nom à l'ouverture (en web seulement : sur un téléphone, le
  // clavier cacherait la date, le cycle et le bouton).
  autoFocusName: boolean;
  // Cycle en boutons d'une ligne sous `lg` (maquette mobile de la duplication).
  compactCycle?: boolean;
  className?: string;
};

// Champs d'une messe, communs à « Nouvelle messe » (KAN-21) et à « Dupliquer
// la messe » (KAN-24) : date (sélecteur natif, bornes du back), nom liturgique
// et cycle. Changer la date coche le cycle de la nouvelle date tant que le
// cycle coché est celui proposé : un cycle choisi à la main est gardé.
export function MassFields({
  form,
  disabled,
  autoFocusName,
  compactCycle = false,
  className,
}: MassFieldsProps) {
  const { errors } = form.formState;
  const [suggestedCycle, setSuggestedCycle] = useState(() =>
    form.getValues('prayer_cycle'),
  );

  const changeDate = (event: ChangeEvent<HTMLInputElement>) => {
    const next = getLiturgicalCycle(event.target.value);

    if (!next) {
      return;
    }

    if (form.getValues('prayer_cycle') === suggestedCycle) {
      form.setValue('prayer_cycle', next, { shouldDirty: true });
    }

    setSuggestedCycle(next);
  };

  return (
    <div
      className={cn(
        'grid gap-5 lg:grid-cols-[3fr_5fr] lg:gap-x-3 lg:gap-y-4',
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
        {...form.register('date', { onChange: changeDate })}
      />
      <FormField
        label="Nom liturgique"
        autoComplete="off"
        autoFocus={autoFocusName}
        aria-required
        readOnly={disabled}
        placeholder="Ex. 1er dimanche de l'Avent"
        error={errors.liturgical_name?.message}
        {...form.register('liturgical_name')}
      />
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
