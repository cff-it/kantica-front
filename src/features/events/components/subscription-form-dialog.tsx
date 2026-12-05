import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useForm, useWatch, type UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FieldLabel } from '@/components/common/field-label';
import { FormTextarea } from '@/components/common/form-textarea';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ExternalChooser, type ChosenExternal } from '@/features/members';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { applyShownServerErrors } from '@/lib/form-errors';

import { formatSubscriptionDues } from '../dues';
import { SELECT_CLASS } from '../form-styles';
import { useSaveOwnSubscription } from '../hooks/use-save-own-subscription';
import {
  SUBSCRIPTION_MESSAGE_MAX,
  subscriptionFormSchema,
  type SubscriptionFormInput,
} from '../schemas';
import type { EventDetail, SubscriptionGuest } from '../types';
import {
  SUBSCRIPTION_REASON_LABELS,
  getSubscriptionFormDefaults,
  getActiveSubscription,
  toOwnSubscriptionInput,
} from '../utils';
import { SubscriptionGuestsField } from './subscription-guests-field';

// Fenêtre du formulaire : elle défile si elle dépasse l'écran (téléphone).
const FORM_CONTENT_CLASS = 'max-h-[92dvh] overflow-y-auto md:max-w-xl';
// Fenêtre du choix d'un invité : hauteur fixe, la liste défile seule.
const CHOOSER_CONTENT_CLASS =
  'flex h-[85dvh] flex-col gap-4 md:h-[min(44rem,90dvh)] md:max-w-xl';

const REASON_OPTIONS = Object.entries(SUBSCRIPTION_REASON_LABELS);

// Champs du back que l'écran montre ; `subscription` (inscriptions fermées
// entre-temps, événement annulé) part en notification.
function isShownField(field: string): boolean {
  return (
    field === 'reason' ||
    field === 'message' ||
    field === 'guest_ids' ||
    field.startsWith('guest_ids.')
  );
}

// « S'inscrire », « Modifier mon inscription » ou « Me réinscrire ».
type SubscriptionMode = 'create' | 'update' | 'resubscribe';

const SUBMIT_LABELS: Record<SubscriptionMode, string> = {
  create: "M'inscrire",
  update: 'Enregistrer',
  resubscribe: 'Me réinscrire',
};

const TITLES: Record<SubscriptionMode, string> = {
  create: "S'inscrire",
  update: 'Modifier mon inscription',
  resubscribe: 'Me réinscrire',
};

type SubscriptionFormProps = {
  event: EventDetail;
  mode: SubscriptionMode;
  save: ReturnType<typeof useSaveOwnSubscription>;
  // Choix d'un invité affiché à la place du formulaire.
  choosing: boolean;
  onChoosingChange: (choosing: boolean) => void;
  onClose: () => void;
};

function SubscriptionForm({
  event,
  mode,
  save,
  choosing,
  onChoosingChange,
  onClose,
}: SubscriptionFormProps) {
  const ids = useId();
  const form = useForm<SubscriptionFormInput>({
    resolver: zodResolver(subscriptionFormSchema),
    defaultValues: getSubscriptionFormDefaults(event.me?.subscription),
  });
  const { errors } = form.formState;
  const guests = useWatch({ control: form.control, name: 'guests' });
  const guestsGroupRef = useRef<HTMLDivElement | null>(null);
  const addGuestRef = useRef<HTMLButtonElement | null>(null);
  // Demandes de focus de « Ajouter un invité », servies après le rendu : retour
  // du choix (le formulaire réapparaît) et retrait d'un invité. Sans ce bouton
  // (dix invités), le groupe des invités.
  const [guestsFocusRequest, setGuestsFocusRequest] = useState(0);
  const [shownChoosing, setShownChoosing] = useState(choosing);

  if (shownChoosing !== choosing) {
    setShownChoosing(choosing);

    if (!choosing) {
      setGuestsFocusRequest((count) => count + 1);
    }
  }

  useEffect(() => {
    if (guestsFocusRequest > 0) {
      (addGuestRef.current ?? guestsGroupRef.current)?.focus();
    }
  }, [guestsFocusRequest]);

  const setGuests = (next: SubscriptionGuest[]) => {
    form.setValue('guests', next, { shouldDirty: true });
    form.clearErrors('guests');
  };

  const addGuest = (guest: ChosenExternal) => {
    const current = form.getValues('guests');

    if (!current.some(({ id }) => id === guest.id)) {
      setGuests([...current, guest]);
    }

    onChoosingChange(false);
  };

  // Les invités sont cités par `guest_ids` (ou `guest_ids.N`) : l'erreur se
  // pose sous le champ des invités, et le focus va à « Ajouter un invité ».
  const setServerError: UseFormSetError<SubscriptionFormInput> = (
    name,
    error,
    options,
  ) => {
    const field: string = name;

    if (field === 'guest_ids' || field.startsWith('guest_ids.')) {
      form.setError('guests', error);

      if (options?.shouldFocus) {
        setGuestsFocusRequest((count) => count + 1);
      }

      return;
    }

    form.setError(name, error, options);
  };

  const onSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        { uuid: event.uuid, input: toOwnSubscriptionInput(values) },
        {
          onSuccess: () => {
            toast.success(
              mode === 'update'
                ? 'Inscription modifiée.'
                : 'Inscription enregistrée.',
            );
            onClose();
          },
          // 422 : sous les champs (la première avec le focus). Inscriptions
          // fermées entre-temps ou événement annulé (`subscription`) : la
          // raison du back en notification, fenêtre fermée, la fiche relue le
          // montre. Événement supprimé (404) ou compte sans le droit (403) :
          // un nouvel essai échouerait pareil.
          onError: (error) => {
            const result = applyShownServerErrors(
              error,
              setServerError,
              isShownField,
            );

            if (result) {
              if (result.hiddenMessage) {
                toast.error(result.hiddenMessage);

                if (result.shownCount === 0) {
                  onClose();
                }
              } else if (result.shownCount === 0) {
                toast.error("Impossible d'enregistrer votre inscription. Réessayez.");
              }

              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Cet événement n'existe plus.");
              onClose();

              return;
            }

            if (isForbiddenError(error)) {
              toast.error('Vous ne pouvez pas vous inscrire à cet événement.');
              onClose();

              return;
            }

            toast.error("Impossible d'enregistrer votre inscription. Réessayez.");
          },
        },
      ),
    )(submitEvent);
  };

  const reasonErrorId = `${ids}-reason-error`;
  const guestsError =
    errors.guests?.message ?? errors.guests?.root?.message ?? undefined;

  return (
    <>
      {/* Masqué, et non démonté, pendant le choix d'un invité : la saisie
          reste. */}
      <form
        noValidate
        hidden={choosing}
        onSubmit={onSubmit}
        className="flex flex-col gap-6"
      >
        <div className="space-y-2">
          <FieldLabel htmlFor={`${ids}-reason`} optional>
            Motif
          </FieldLabel>
          <select
            id={`${ids}-reason`}
            aria-invalid={errors.reason ? true : undefined}
            aria-describedby={errors.reason ? reasonErrorId : undefined}
            className={SELECT_CLASS}
            {...form.register('reason')}
          >
            <option value="">Aucun motif</option>
            {REASON_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors.reason ? (
            <p id={reasonErrorId} role="alert" className="text-sm text-destructive">
              {errors.reason.message}
            </p>
          ) : null}
        </div>
        <FormTextarea
          label="Message"
          optional
          maxLength={SUBSCRIPTION_MESSAGE_MAX}
          error={errors.message?.message}
          hint={
            <p className="text-sm text-muted-foreground">
              Pour le responsable. Un invité qui n&apos;est pas dans la liste ?
              Donnez ici son nom.
            </p>
          }
          {...form.register('message')}
        />
        <SubscriptionGuestsField
          guests={guests}
          groupRef={guestsGroupRef}
          addButtonRef={addGuestRef}
          error={guestsError}
          onAdd={() => onChoosingChange(true)}
          onRemove={(guest) => {
            setGuests(
              form.getValues('guests').filter(({ id }) => id !== guest.id),
            );
            setGuestsFocusRequest((count) => count + 1);
          }}
        />
        {event.dues_amount !== null ? (
          <p className="text-base text-muted-foreground">
            {formatSubscriptionDues(event.dues_amount, guests.length)}
          </p>
        ) : null}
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
            {SUBMIT_LABELS[mode]}
          </ActionButton>
        </DialogFooter>
      </form>

      {choosing ? (
        <ExternalChooser
          label="Choisir un invité"
          chosenIds={guests.map(({ id }) => id)}
          onPick={addGuest}
          onCancel={() => onChoosingChange(false)}
        />
      ) : null}
    </>
  );
}

type SubscriptionFormDialogProps = {
  event: EventDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Fenêtre « S'inscrire », « Modifier mon inscription » ou « Me réinscrire »
// (KAN-119) : motif, message et invités, tous facultatifs. Feuille en bas sur
// mobile, fenêtre centrée dès `md`. Sur un événement qui demande une
// cotisation, le total à payer suit les invités choisis (KAN-120). Les invités
// se choisissent dans la même fenêtre, à la place du formulaire : « Retour » ou
// Échap y ramènent sans rien changer. Le formulaire repart de l'inscription à
// chaque ouverture ; une réinscription repart de zéro. Pendant l'envoi, la
// fenêtre ne se ferme pas.
export function SubscriptionFormDialog({
  event,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: SubscriptionFormDialogProps) {
  const save = useSaveOwnSubscription();
  const [choosing, setChoosing] = useState(false);
  const subscription = event.me?.subscription;
  const currentMode: SubscriptionMode = getActiveSubscription(subscription)
    ? 'update'
    : subscription
      ? 'resubscribe'
      : 'create';
  // Mode lu à l'ouverture : la fiche renvoyée par l'envoi le changerait
  // pendant l'animation de sortie (« S'inscrire » deviendrait « Modifier mon
  // inscription »).
  const [mode, setMode] = useState(currentMode);
  // Chaque ouverture commence par le formulaire. Remis à l'ouverture et non à
  // la fermeture : le choix reste affiché pendant l'animation de sortie.
  const [shownOpen, setShownOpen] = useState(open);

  if (shownOpen !== open) {
    setShownOpen(open);

    if (open) {
      setChoosing(false);
      setMode(currentMode);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !save.isPending) {
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={save.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
        onEscapeKeyDown={(escapeEvent) => {
          if (choosing) {
            escapeEvent.preventDefault();
            setChoosing(false);
          }
        }}
        className={choosing ? CHOOSER_CONTENT_CLASS : FORM_CONTENT_CLASS}
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold wrap-anywhere md:text-3xl">
            {choosing ? 'Invité' : TITLES[mode]}
          </DialogTitle>
          <DialogDescription className="text-base wrap-anywhere">
            {choosing
              ? 'Choisissez un externe de la chorale.'
              : `« ${event.name} ». Le responsable de l'événement voit votre motif, votre message et vos invités.`}
          </DialogDescription>
        </DialogHeader>
        <SubscriptionForm
          event={event}
          mode={mode}
          save={save}
          choosing={choosing}
          onChoosingChange={setChoosing}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
