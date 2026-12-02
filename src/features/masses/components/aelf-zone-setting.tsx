import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { isForbiddenError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import {
  useChoirSettings,
  useUpdateChoirSettings,
} from '../hooks/use-choir-settings';
import { AELF_ZONE_OPTIONS } from '../readings';
import { aelfZoneSchema, type AelfZoneFormInput } from '../schemas';
import type { AelfZone } from '../types';

const SELECT_CLASS =
  'h-12 w-full cursor-pointer rounded-xl border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 dark:scheme-dark';

function AelfZoneForm({ zone }: { zone: AelfZone }) {
  const ids = useId();
  const save = useUpdateChoirSettings();
  const form = useForm<AelfZoneFormInput>({
    resolver: zodResolver(aelfZoneSchema),
    defaultValues: { aelf_zone: zone },
  });
  const error = form.formState.errors.aelf_zone?.message;

  const submit = form.handleSubmit((values) => {
    save.mutate(values, {
      onSuccess: (settings) => form.reset({ aelf_zone: settings.aelf_zone }),
      onError: (failure) => {
        if (applyServerErrors(failure, form.setError)) {
          return;
        }

        toast.error(
          isForbiddenError(failure)
            ? "Vous n'avez pas le droit de régler le calendrier des lectures."
            : "Impossible d'enregistrer le calendrier. Réessayez.",
        );
      },
    });
  });

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-3"
    >
      <div className="space-y-2 lg:w-80">
        <label htmlFor={`${ids}-zone`} className="text-base font-semibold">
          Calendrier liturgique
        </label>
        <select
          id={`${ids}-zone`}
          className={SELECT_CLASS}
          disabled={save.isPending}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${ids}-zone-error` : undefined}
          {...form.register('aelf_zone')}
        >
          {AELF_ZONE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error ? (
          <p id={`${ids}-zone-error`} role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>
      <ActionButton
        type="submit"
        loading={save.isPending}
        className="lg:mt-8 lg:h-12 lg:w-auto lg:px-6"
      >
        Enregistrer le calendrier
      </ActionButton>
    </form>
  );
}

// « Lectures du jour » (KAN-109, « Réglages des messes », admin et
// secrétaire) : le calendrier liturgique de l'AELF dont viennent les lectures
// et le nom proposé d'une nouvelle messe (Afrique par défaut). Relu à chaque
// ouverture de l'écran, comme l'heure habituelle.
export function AelfZoneSetting() {
  const titleId = useId();
  const settings = useChoirSettings({ fresh: true });

  return (
    <section aria-labelledby={titleId} className="mb-10 flex flex-col gap-4">
      <h2 id={titleId} className="text-3xl">
        Lectures du jour
      </h2>
      <p className="text-base text-muted-foreground">
        Elles viennent de l'AELF, selon ce calendrier, à la création d'une messe
        ou avec « Récupérer les lectures du jour ». Les messes déjà créées
        gardent les leurs.
      </p>
      {settings.data && settings.isFetchedAfterMount ? (
        <AelfZoneForm zone={settings.data.aelf_zone} />
      ) : settings.isError ? (
        <p role="alert" className="text-destructive">
          Impossible de charger le calendrier des lectures.
        </p>
      ) : (
        <p role="status" className="text-muted-foreground">
          Chargement du calendrier…
        </p>
      )}
    </section>
  );
}
