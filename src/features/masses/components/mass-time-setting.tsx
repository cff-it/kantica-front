import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import {
  useChoirSettings,
  useUpdateChoirSettings,
} from '../hooks/use-choir-settings';
import { choirSettingsSchema, type ChoirSettingsFormInput } from '../schemas';

const TITLE = 'Heure habituelle';

function MassTimeSettingForm({ massTime }: { massTime: string | null }) {
  const save = useUpdateChoirSettings();
  const form = useForm<ChoirSettingsFormInput>({
    resolver: zodResolver(choirSettingsSchema),
    defaultValues: { mass_time: massTime ?? '' },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    save.mutate(
      { mass_time: values.mass_time === '' ? null : values.mass_time },
      {
        onSuccess: (settings) =>
          form.reset({ mass_time: settings.mass_time ?? '' }),
        onError: (error) => {
          if (applyServerErrors(error, form.setError)) {
            return;
          }

          toast.error(
            isForbiddenError(error)
              ? "Vous n'avez pas le droit de régler l'heure des messes."
              : "Impossible d'enregistrer l'heure. Réessayez.",
          );
        },
      },
    );
  });

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-3"
    >
      <div className="lg:w-60">
        <FormField
          label="Heure des messes"
          optional
          type="time"
          step={60}
          readOnly={save.isPending}
          className="dark:scheme-dark"
          error={errors.mass_time?.message}
          {...form.register('mass_time')}
        />
      </div>
      <ActionButton
        type="submit"
        loading={save.isPending}
        className="lg:mt-8 lg:h-12 lg:w-auto lg:px-6"
      >
        Enregistrer l'heure
      </ActionButton>
    </form>
  );
}

// « Heure habituelle » des messes (KAN-106, « Réglages des messes », admin et
// secrétaire) : l'heure que propose « Nouvelle messe ». Champ vide : aucune
// heure proposée. Relue à chaque ouverture de l'écran : le formulaire ne lit sa
// valeur qu'au montage.
export function MassTimeSetting() {
  const titleId = useId();
  const settings = useChoirSettings({ fresh: true });

  return (
    <section aria-labelledby={titleId} className="mb-10 flex flex-col gap-4">
      <h2 id={titleId} className="text-3xl">
        {TITLE}
      </h2>
      <p className="text-base text-muted-foreground">
        Proposée à la création d'une messe, qui peut en changer. Les messes déjà
        créées gardent leur heure.
      </p>
      {settings.data && settings.isFetchedAfterMount ? (
        <MassTimeSettingForm massTime={settings.data.mass_time} />
      ) : settings.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-destructive">
            {isForbiddenError(settings.error)
              ? "Votre compte n'a pas accès aux réglages de la chorale."
              : "Impossible de charger l'heure habituelle."}
          </p>
          {isForbiddenError(settings.error) ? null : (
            <Button
              variant="outline"
              className="h-11 rounded-xl px-4 text-base font-semibold"
              onClick={() => void settings.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : (
        <p role="status" className="text-muted-foreground">
          Chargement de l'heure…
        </p>
      )}
    </section>
  );
}
