import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  Controller,
  useForm,
  useWatch,
  type UseFormSetError,
} from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FieldLabel } from '@/components/common/field-label';
import { FormField } from '@/components/common/form-field';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useCurrentUser } from '@/features/auth';
import { MemberChooser, type CommissionMember } from '@/features/members';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { applyShownServerErrors } from '@/lib/form-errors';
import { getEventPath } from '@/lib/paths';

import { NATIVE_PICKER_CLASS, SELECT_CLASS } from '../form-styles';
import { useEventTypes } from '../hooks/use-event-types';
import { usePlaces } from '../hooks/use-places';
import { useSaveEvent } from '../hooks/use-save-event';
import { eventFormSchema, type EventFormInput } from '../schemas';
import type { EventDetail, EventType, Place } from '../types';
import {
  getCreatorAsManager,
  getDefaultEventName,
  getDefaultSubscriptionsEnabled,
  getEventFormDefaults,
  getRowErrorProps,
  getSelectableTypes,
  toEventInput,
} from '../utils';
import { EventManagerField } from './event-manager-field';
import { EventSubscriptionsFields } from './event-subscriptions-fields';
import { EventTypeTiles } from './event-type-tiles';
import { PlaceFormDialog } from './place-form-dialog';

// Fenêtre du formulaire : elle défile si elle dépasse l'écran (téléphone).
const FORM_CONTENT_CLASS = 'max-h-[92dvh] overflow-y-auto md:max-w-2xl';
// Fenêtre du choix du responsable : hauteur fixe, la liste défile seule.
const CHOOSER_CONTENT_CLASS =
  'flex h-[85dvh] flex-col gap-4 md:h-[min(44rem,90dvh)] md:max-w-xl';

// Champs du back que l'écran montre (les dates du début, de la fin, de
// l'ouverture et de la clôture des inscriptions sous leur rangée) ; une erreur
// sur un autre champ part en notification.
const SHOWN_FIELDS = new Set([
  'event_type_id',
  'name',
  'date_start',
  'date_end',
  'place_id',
  'manager_id',
  'subscriptions_open_at',
  'subscriptions_close_at',
  'dues_amount',
]);

// Erreurs du back posées sous une rangée de date et d'heure : erreur du
// formulaire et champ qui prend le focus (la date, ou l'heure quand la date
// est vide).
const ROW_ERRORS = {
  date_start: { root: 'root.dateStart', date: 'date', time: 'time' },
  date_end: { root: 'root.dateEnd', date: 'end_date', time: 'end_time' },
  subscriptions_open_at: {
    root: 'root.subscriptionsOpen',
    date: 'open_date',
    time: 'open_time',
  },
  subscriptions_close_at: {
    root: 'root.subscriptionsClose',
    date: 'close_date',
    time: 'close_time',
  },
} as const;

type EventFormProps = {
  // Événement à modifier ; absent pour une création.
  event?: EventDetail;
  types: EventType[];
  places: Place[];
  save: ReturnType<typeof useSaveEvent>;
  // Choix du responsable affiché à la place du formulaire.
  choosing: boolean;
  onChoosingChange: (choosing: boolean) => void;
  onClose: () => void;
};

function EventForm({
  event,
  types,
  places,
  save,
  choosing,
  onChoosingChange,
  onClose,
}: EventFormProps) {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const ids = useId();
  // Responsable par défaut d'une création : le créateur, s'il est choriste
  // (le back ne pose pas le compte administrateur originel). Un back d'avant
  // `choir_member` le pose pour tout compte : responsable proposé aussi.
  const creator =
    user && user.choir_member !== false ? getCreatorAsManager(user) : null;
  const form = useForm<EventFormInput>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: getEventFormDefaults(event, types, creator),
  });
  const { errors } = form.formState;
  const placeId = useWatch({ control: form.control, name: 'place_id' });
  const selectedPlace = places.find((place) => place.id === placeId);
  // Dernier lieu choisi dans la liste. Si une liste rechargée ne le contient
  // plus (supprimé ailleurs pendant la saisie), le choix est vidé et une phrase
  // le dit, comme pour un type de voix retiré (KAN-116) : sinon la liste
  // afficherait « Aucun lieu » en gardant l'ancien choix, refusé à l'envoi.
  const [knownPlace, setKnownPlace] = useState<Pick<
    Place,
    'id' | 'name'
  > | null>(selectedPlace ?? null);

  if (
    selectedPlace &&
    (knownPlace?.id !== selectedPlace.id ||
      knownPlace.name !== selectedPlace.name)
  ) {
    setKnownPlace({ id: selectedPlace.id, name: selectedPlace.name });
  }

  const placeRemoved =
    knownPlace !== null && !places.some((place) => place.id === knownPlace.id);
  const removedPlaceName =
    knownPlace && placeRemoved && placeId === null ? knownPlace.name : null;

  useEffect(() => {
    if (placeRemoved && form.getValues('place_id') === knownPlace?.id) {
      form.setValue('place_id', null, { shouldDirty: true });
    }
  }, [placeRemoved, knownPlace, form]);
  const [placeDialogOpen, setPlaceDialogOpen] = useState(false);
  const placeFocus = useReturnFocus();
  const managerButtonRef = useRef<HTMLButtonElement | null>(null);
  // Demandes de focus du bouton du responsable, servies après le rendu : retour
  // du choix (le formulaire réapparaît) et « Retirer » (« Choisir un membre »
  // remplace le bouton retiré).
  const [managerFocusRequest, setManagerFocusRequest] = useState(0);
  const [shownChoosing, setShownChoosing] = useState(choosing);

  if (shownChoosing !== choosing) {
    setShownChoosing(choosing);

    if (!choosing) {
      setManagerFocusRequest((count) => count + 1);
    }
  }

  useEffect(() => {
    if (managerFocusRequest > 0) {
      managerButtonRef.current?.focus();
    }
  }, [managerFocusRequest]);

  // Changer de type remplace l'intitulé tant qu'il est vide ou qu'il est encore
  // celui proposé pour l'ancien type : un intitulé saisi à la main est gardé.
  // À la création, le choix des inscriptions suit le type de la même façon
  // (pas pour une répétition) tant qu'il n'a pas été changé.
  const changeType = (nextId: number) => {
    const previous = types.find(
      (type) => type.id === form.getValues('event_type_id'),
    );
    const next = types.find((type) => type.id === nextId);
    const currentName = form.getValues('name');

    form.setValue('event_type_id', nextId, { shouldDirty: true });
    form.clearErrors('event_type_id');

    if (currentName.trim() === '' || currentName === getDefaultEventName(previous)) {
      form.setValue('name', getDefaultEventName(next), { shouldDirty: true });
    }

    if (
      !event &&
      form.getValues('subscriptions_enabled') ===
        getDefaultSubscriptionsEnabled(previous)
    ) {
      form.setValue(
        'subscriptions_enabled',
        getDefaultSubscriptionsEnabled(next),
        { shouldDirty: true },
      );
    }
  };

  const pickManager = (manager: CommissionMember | null) => {
    form.setValue('manager', manager, { shouldDirty: true });
    form.setValue('manager_is_default', false);
    form.clearErrors('manager');
  };

  // Le back lit date et heure en un seul champ (`date_start`, `date_end`, et
  // l'ouverture et la clôture des inscriptions) : son erreur se pose sous la
  // rangée, et le focus va à la date (à l'heure, quand la date est vide). Le
  // responsable est cité par `manager_id`, gardé dans `manager` (son nom est
  // affiché).
  const setServerError: UseFormSetError<EventFormInput> = (
    name,
    error,
    options,
  ) => {
    const field: string = name;

    if (Object.hasOwn(ROW_ERRORS, field)) {
      const row = ROW_ERRORS[field as keyof typeof ROW_ERRORS];

      form.setError(row.root, error);

      if (options?.shouldFocus) {
        form.setFocus(form.getValues(row.date) ? row.date : row.time);
      }

      return;
    }

    // Cotisation refusée (des paiements empêchent de la retirer) alors que les
    // inscriptions sont décochées : le champ est masqué, l'erreur va sous la
    // case « Prendre des inscriptions », qui prend le focus.
    if (field === 'dues_amount' && !form.getValues('subscriptions_enabled')) {
      form.setError('root.dues', error);

      if (options?.shouldFocus) {
        form.setFocus('subscriptions_enabled');
      }

      return;
    }

    form.setError(field === 'manager_id' ? 'manager' : name, error, options);
  };

  const onSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        { uuid: event?.uuid, input: toEventInput(values, !event) },
        {
          onSuccess: (saved) => {
            toast.success(event ? 'Événement modifié.' : 'Événement créé.');
            onClose();

            if (!event) {
              void navigate(getEventPath(saved.uuid));
            }
          },
          // 422 : sous les champs (la première avec le focus), ou en
          // notification pour un champ que l'écran ne montre pas. Événement
          // supprimé entre-temps (404) ou droit retiré (403) : un nouvel essai
          // échouerait pareil, notification et fenêtre fermée.
          onError: (error) => {
            const result = applyShownServerErrors(error, setServerError, (name) =>
              SHOWN_FIELDS.has(name),
            );

            if (result) {
              if (result.hiddenMessage) {
                toast.error(result.hiddenMessage);
              } else if (result.shownCount === 0) {
                toast.error("Impossible d'enregistrer l'événement. Réessayez.");
              }

              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Cet événement n'existe plus.");
              onClose();

              return;
            }

            if (isForbiddenError(error)) {
              toast.error("Vous n'avez pas le droit de gérer les événements.");
              onClose();

              return;
            }

            toast.error("Impossible d'enregistrer l'événement. Réessayez.");
          },
        },
      ),
    )(submitEvent);
  };

  const placeErrorId = `${ids}-place-error`;
  const placeHintId = `${ids}-place-hint`;
  const placeNoticeId = `${ids}-place-notice`;
  const dateStartErrorId = `${ids}-date-start-error`;
  const dateEndErrorId = `${ids}-date-end-error`;

  // Le début change : l'erreur de la fin (« doit suivre le début ») peut ne
  // plus valoir, elle s'efface avec celle du début.
  const clearDateErrors = () => {
    form.clearErrors('root.dateStart');
    form.clearErrors('root.dateEnd');
  };

  return (
    <>
      {/* Masqué, et non démonté, pendant le choix du responsable : la saisie
          reste. */}
      <form
        noValidate
        hidden={choosing}
        onSubmit={onSubmit}
        className="flex flex-col gap-6"
      >
        <Controller
          control={form.control}
          name="event_type_id"
          render={({ field }) => (
            <EventTypeTiles
              name={`${ids}-type`}
              types={getSelectableTypes(types, event?.type.id)}
              value={field.value}
              onChange={changeType}
              onBlur={field.onBlur}
              inputRef={field.ref}
              error={errors.event_type_id?.message}
            />
          )}
        />
        <FormField
          label="Intitulé"
          required
          autoComplete="off"
          maxLength={255}
          error={errors.name?.message}
          {...form.register('name')}
        />
        <fieldset className="min-w-0 space-y-2">
          <legend className="mb-2 text-base font-semibold">Début</legend>
          <div className="grid grid-cols-5 gap-4">
            <div className="col-span-3 min-w-0">
              <FormField
                label="Date"
                type="date"
                required
                className={NATIVE_PICKER_CLASS}
                error={errors.date?.message}
                {...getRowErrorProps(dateStartErrorId, errors.root?.dateStart)}
                {...form.register('date', {
                  onChange: clearDateErrors,
                })}
              />
            </div>
            <div className="col-span-2 min-w-0">
              <FormField
                label="Heure"
                type="time"
                required
                className={NATIVE_PICKER_CLASS}
                error={errors.time?.message}
                {...getRowErrorProps(dateStartErrorId, errors.root?.dateStart)}
                {...form.register('time', {
                  onChange: clearDateErrors,
                })}
              />
            </div>
          </div>
          {errors.root?.dateStart ? (
            <p
              id={dateStartErrorId}
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.root.dateStart.message}
            </p>
          ) : null}
        </fieldset>
        <fieldset className="min-w-0 space-y-2">
          <legend className="mb-2 text-base font-semibold">
            Fin
            <span className="font-normal text-muted-foreground">
              {' (facultatif)'}
            </span>
          </legend>
          <div className="grid grid-cols-5 gap-4">
            <div className="col-span-3 min-w-0">
              <FormField
                label="Date"
                type="date"
                className={NATIVE_PICKER_CLASS}
                error={errors.end_date?.message}
                {...getRowErrorProps(dateEndErrorId, errors.root?.dateEnd)}
                {...form.register('end_date', {
                  onChange: () => form.clearErrors('root.dateEnd'),
                })}
              />
            </div>
            <div className="col-span-2 min-w-0">
              <FormField
                label="Heure"
                type="time"
                className={NATIVE_PICKER_CLASS}
                error={errors.end_time?.message}
                {...getRowErrorProps(dateEndErrorId, errors.root?.dateEnd)}
                {...form.register('end_time', {
                  onChange: () => form.clearErrors('root.dateEnd'),
                })}
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Une heure sans date : l&apos;événement finit le jour même.
          </p>
          {errors.root?.dateEnd ? (
            <p
              id={dateEndErrorId}
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.root.dateEnd.message}
            </p>
          ) : null}
        </fieldset>
        <div className="space-y-2">
          <FieldLabel htmlFor={`${ids}-place`} optional>
            Lieu
          </FieldLabel>
          <div className="flex gap-2">
            <Controller
              control={form.control}
              name="place_id"
              render={({ field }) => (
                <select
                  id={`${ids}-place`}
                  ref={field.ref}
                  name={field.name}
                  value={field.value === null ? '' : String(field.value)}
                  onChange={(changeEvent) => {
                    const value = changeEvent.target.value;

                    if (value === '') {
                      setKnownPlace(null);
                    }

                    field.onChange(value === '' ? null : Number(value));
                    form.clearErrors('place_id');
                  }}
                  onBlur={field.onBlur}
                  aria-invalid={errors.place_id ? true : undefined}
                  aria-describedby={
                    [
                      selectedPlace?.address ? placeHintId : null,
                      removedPlaceName ? placeNoticeId : null,
                      errors.place_id ? placeErrorId : null,
                    ]
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                  className={SELECT_CLASS}
                >
                  <option value="">Aucun lieu</option>
                  {places.map((place) => (
                    <option key={place.id} value={place.id}>
                      {place.name}
                    </option>
                  ))}
                </select>
              )}
            />
            <Button
              type="button"
              variant="outline"
              onClick={(clickEvent) => {
                placeFocus.remember(clickEvent.currentTarget);
                setPlaceDialogOpen(true);
              }}
              className="h-12 shrink-0 gap-2 rounded-xl px-3 text-base font-semibold text-link hover:text-link md:px-4"
            >
              <Plus aria-hidden className="size-5" />
              <span className="max-md:sr-only">Nouveau lieu</span>
            </Button>
          </div>
          {selectedPlace?.address ? (
            <p id={placeHintId} className="text-sm text-muted-foreground">
              {selectedPlace.address}
            </p>
          ) : null}
          {removedPlaceName ? (
            <p
              id={placeNoticeId}
              role="status"
              className="text-sm text-muted-foreground"
            >
              {`Le lieu « ${removedPlaceName} » vient d'être retiré de la liste : choisissez-en un autre ou laissez « Aucun lieu ».`}
            </p>
          ) : null}
          {errors.place_id ? (
            <p id={placeErrorId} role="alert" className="text-sm text-destructive">
              {errors.place_id.message}
            </p>
          ) : null}
        </div>
        <Controller
          control={form.control}
          name="manager"
          render={({ field }) => (
            <EventManagerField
              manager={field.value}
              buttonRef={(element) => {
                managerButtonRef.current = element;
                field.ref(element);
              }}
              hint={
                !event && creator
                  ? "Le membre qui s'occupe de l'événement : vous, par défaut."
                  : "Le membre qui s'occupe de l'événement."
              }
              error={errors.manager?.message}
              onChoose={() => onChoosingChange(true)}
              onRemove={() => {
                pickManager(null);
                setManagerFocusRequest((count) => count + 1);
              }}
            />
          )}
        />
        <EventSubscriptionsFields
          form={form}
          idPrefix={ids}
          subscriptionsCount={event?.subscriptions_count ?? 0}
        />
        {errors.root?.server?.message ? (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.server.message}
          </p>
        ) : null}
        <DialogFooter className="gap-3 sm:items-center">
          <DialogClose asChild>
            <ActionButton
              type="button"
              variant="ghost"
              disabled={save.isPending}
              className="text-muted-foreground sm:w-auto"
            >
              Annuler
            </ActionButton>
          </DialogClose>
          <ActionButton
            type="submit"
            loading={save.isPending}
            className="sm:w-auto"
          >
            {event ? 'Enregistrer' : "Créer l'événement"}
          </ActionButton>
        </DialogFooter>
      </form>

      {choosing ? (
        <MemberChooser
          label="Choisir le responsable"
          selectedId={form.getValues('manager')?.id ?? null}
          onPick={(manager) => {
            pickManager(manager);
            onChoosingChange(false);
          }}
          onCancel={() => onChoosingChange(false)}
        />
      ) : null}

      <PlaceFormDialog
        open={placeDialogOpen}
        onOpenChange={setPlaceDialogOpen}
        onSaved={(place) => {
          form.setValue('place_id', place.id, { shouldDirty: true });
          form.clearErrors('place_id');
        }}
        onCloseAutoFocus={placeFocus.onCloseAutoFocus}
      />
    </>
  );
}

type EventFormLoaderProps = Omit<EventFormProps, 'types' | 'places'>;

// Le formulaire attend les types et les lieux : ses valeurs de départ (premier
// type proposé) en dépendent. Une fois affiché, il le reste, même si un
// rechargement échoue : la saisie ne doit pas se perdre.
function EventFormLoader(props: EventFormLoaderProps) {
  const types = useEventTypes();
  const places = usePlaces();

  if (types.data && places.data) {
    return <EventForm {...props} types={types.data} places={places.data} />;
  }

  if (types.isError || places.isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-8 text-center"
      >
        <p className="text-destructive">
          Impossible de charger les types et les lieux.
        </p>
        <Button
          variant="outline"
          className="h-12 rounded-xl px-5 text-base font-semibold"
          onClick={() => {
            void types.refetch();
            void places.refetch();
          }}
        >
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <p role="status" className="py-8 text-center text-muted-foreground">
      Chargement…
    </p>
  );
}

type EventFormDialogProps = {
  // Événement à modifier ; absent pour « Nouvel événement ».
  event?: EventDetail;
  // Bouton qui ouvre la fenêtre (il reprend le focus à la fermeture).
  trigger: ReactNode;
};

// Fenêtre « Nouvel événement » ou « Modifier l'événement » (KAN-12, KAN-117) :
// type, intitulé (proposé d'après le type), début, fin facultative, lieu (avec
// « Nouveau lieu » par-dessus) et responsable (le créateur par défaut).
// Feuille en bas sur mobile, fenêtre centrée dès `md`. Le responsable se
// choisit dans la même fenêtre, à la place du formulaire : « Retour » ou Échap
// y ramènent sans rien changer. Le formulaire est démonté à la fermeture : il
// repart de l'événement à chaque ouverture. Pendant l'envoi, la fenêtre ne se
// ferme pas. Une création ouvre la fiche du nouvel événement.
export function EventFormDialog({ event, trigger }: EventFormDialogProps) {
  const [open, setOpen] = useState(false);
  const save = useSaveEvent();
  const [choosing, setChoosing] = useState(false);
  // Chaque ouverture commence par le formulaire. Remis à l'ouverture et non à
  // la fermeture : le choix reste affiché pendant l'animation de sortie.
  const [shownOpen, setShownOpen] = useState(open);

  if (shownOpen !== open) {
    setShownOpen(open);

    if (open) {
      setChoosing(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !save.isPending) {
          setOpen(next);
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <SheetDialogContent
        closeDisabled={save.isPending}
        onEscapeKeyDown={(escapeEvent) => {
          if (choosing) {
            escapeEvent.preventDefault();
            setChoosing(false);
          }
        }}
        className={choosing ? CHOOSER_CONTENT_CLASS : FORM_CONTENT_CLASS}
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            {choosing
              ? 'Responsable'
              : event
                ? "Modifier l'événement"
                : 'Nouvel événement'}
          </DialogTitle>
          <DialogDescription className="text-base">
            {choosing
              ? "Choisissez le membre qui s'occupe de l'événement."
              : "Les présences se saisissent à partir du jour de l'événement."}
          </DialogDescription>
        </DialogHeader>
        <EventFormLoader
          event={event}
          save={save}
          choosing={choosing}
          onChoosingChange={setChoosing}
          onClose={() => setOpen(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
