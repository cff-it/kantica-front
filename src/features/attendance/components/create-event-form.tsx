import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, type UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { isForbiddenError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import { getDefaultEventName } from '../event-types';
import { useCreateEvent } from '../hooks/use-create-event';
import { createEventSchema, type CreateEventFormInput } from '../schemas';
import type { EventType } from '../types';
import { getCreateEventDefaults, toCreateEventInput } from '../utils';
import { EventTypePicker } from './event-type-picker';

type CreateEventFormProps = {
  // Appelé après la création : la feuille se ferme.
  onCreated: () => void;
};

// Native `type="date"` et `type="time"` : le sélecteur de date partagé
// (`DatePickerDialog`) est borné à aujourd'hui, alors qu'un événement se crée
// surtout à venir. `scheme-dark` fait suivre le thème sombre au sélecteur.
const NATIVE_PICKER = 'dark:scheme-dark';

// Formulaire « Nouvel événement » (maquettes 06 et 05) : type, intitulé
// (prérempli avec le type, vide pour « Autre »), date, heure et lieu facultatif.
// Monté à l'ouverture de la feuille : il repart donc toujours des valeurs par
// défaut. La date et l'heure se lisent à l'heure de la chorale côté back.
export function CreateEventForm({ onCreated }: CreateEventFormProps) {
  const createEvent = useCreateEvent();
  const form = useForm<CreateEventFormInput>({
    resolver: zodResolver(createEventSchema),
    defaultValues: getCreateEventDefaults(),
  });
  const { errors } = form.formState;
  const saving = createEvent.isPending;

  // Changer de type remplace l'intitulé tant qu'il est vide ou qu'il est encore
  // celui proposé pour l'ancien type : un intitulé saisi à la main est gardé.
  const changeType = (next: EventType) => {
    const previousName = getDefaultEventName(form.getValues('type'));
    const currentName = form.getValues('name');

    form.setValue('type', next, { shouldDirty: true });

    if (currentName.trim() === '' || currentName === previousName) {
      form.setValue('name', getDefaultEventName(next));
    }
  };

  // Le back lit la date et l'heure en un seul champ, `date_start` : son erreur
  // vise le couple, pas « Date » seule (le message peut parler de l'heure). Elle
  // se pose sous la rangée date et heure ; le focus va à la date quand elle est
  // la première erreur de la réponse, et elle s'efface dès que l'un des deux
  // champs change.
  const setServerError: UseFormSetError<CreateEventFormInput> = (
    name,
    error,
    options,
  ) => {
    const field: string = name;

    if (field !== 'date_start') {
      form.setError(name, error, options);

      return;
    }

    form.setError('root.dateStart', error);

    if (options?.shouldFocus) {
      form.setFocus('date');
    }
  };

  const clearDateStartError = () => {
    form.clearErrors('root.dateStart');
  };

  const onSubmit = form.handleSubmit((values) => {
    createEvent.mutate(toCreateEventInput(values), {
      onSuccess: () => {
        toast.success('Événement créé.');
        onCreated();
      },
      onError: (error) => {
        if (applyServerErrors(error, setServerError)) {
          return;
        }

        toast.error(
          isForbiddenError(error)
            ? 'Vous n\'avez pas le droit de créer un événement.'
            : 'Impossible de créer l\'événement. Réessayez.',
        );
      },
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <Controller
        control={form.control}
        name="type"
        render={({ field }) => (
          <EventTypePicker
            name={field.name}
            value={field.value}
            onChange={changeType}
            onBlur={field.onBlur}
            disabled={saving}
            error={errors.type?.message}
          />
        )}
      />
      <FormField
        label="Intitulé"
        autoComplete="off"
        aria-required
        error={errors.name?.message}
        {...form.register('name')}
      />
      <div className="space-y-2">
        <div className="grid grid-cols-5 gap-4">
          <div className="col-span-3 min-w-0">
            <FormField
              label="Date"
              type="date"
              aria-required
              className={NATIVE_PICKER}
              error={errors.date?.message}
              {...form.register('date', { onChange: clearDateStartError })}
            />
          </div>
          <div className="col-span-2 min-w-0">
            <FormField
              label="Heure"
              type="time"
              aria-required
              className={NATIVE_PICKER}
              error={errors.time?.message}
              {...form.register('time', { onChange: clearDateStartError })}
            />
          </div>
        </div>
        {errors.root?.dateStart ? (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.dateStart.message}
          </p>
        ) : null}
      </div>
      <FormField
        label="Lieu"
        optional
        autoComplete="off"
        placeholder="Ex. Salle paroissiale, Faravohitra"
        error={errors.location?.message}
        {...form.register('location')}
      />
      <p className="text-base text-muted-foreground">
        Les présences se saisissent à partir du jour de l'événement.
      </p>
      {errors.root?.server ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.server.message}
        </p>
      ) : null}
      <DialogFooter className="gap-3 sm:items-center">
        <DialogClose asChild>
          <ActionButton
            type="button"
            variant="ghost"
            className="text-muted-foreground sm:w-auto"
          >
            Annuler
          </ActionButton>
        </DialogClose>
        <ActionButton type="submit" loading={saving} className="sm:w-auto">
          Créer l'événement
        </ActionButton>
      </DialogFooter>
    </form>
  );
}
