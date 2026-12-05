import { zodResolver } from '@hookform/resolvers/zod';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Controller, useForm, type UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { PhoneField } from '@/components/common/phone-field';
import { SegmentedControl } from '@/components/common/segmented-control';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import {
  EXTERNAL_TYPE_OPTIONS,
  getExternalDefaults,
  toExternalInput,
} from '../externals';
import { useSaveExternal } from '../hooks/use-save-external';
import { externalSchema, type ExternalFormInput } from '../schemas';
import type { CommissionMember, External } from '../types';
import { ExternalMemberField } from './external-member-field';
import { MemberChooser } from './member-chooser';

// Fenêtre du formulaire : elle défile si elle dépasse l'écran (téléphone).
const FORM_CONTENT_CLASS = 'max-h-[92dvh] overflow-y-auto md:max-w-xl';
// Fenêtre du choix du membre : hauteur fixe, la liste défile seule.
const CHOOSER_CONTENT_CLASS =
  'flex h-[85dvh] flex-col gap-4 md:h-[min(44rem,90dvh)] md:max-w-xl';

type ExternalFormProps = {
  // Externe à modifier ; absent pour un ajout.
  external?: External;
  // Enregistrement, porté par la fenêtre : elle ne se ferme pas tant qu'il est
  // en cours (voir `ExternalFormDialog`).
  save: ReturnType<typeof useSaveExternal>;
  // Choix du membre de rattachement affiché à la place du formulaire.
  choosing: boolean;
  onChoosingChange: (choosing: boolean) => void;
  onClose: () => void;
};

function ExternalForm({
  external,
  save,
  choosing,
  onChoosingChange,
  onClose,
}: ExternalFormProps) {
  const id = useId();
  const form = useForm<ExternalFormInput>({
    resolver: zodResolver(externalSchema),
    defaultValues: getExternalDefaults(external),
  });
  const { errors } = form.formState;
  const memberButtonRef = useRef<HTMLButtonElement | null>(null);
  // Demandes de focus du bouton du membre de rattachement, servies après le
  // rendu : retour du choix (le formulaire réapparaît) et « Retirer » (le
  // bouton « Choisir un membre » remplace celui qui a été retiré).
  const [memberFocusRequest, setMemberFocusRequest] = useState(0);
  const [shownChoosing, setShownChoosing] = useState(choosing);

  if (shownChoosing !== choosing) {
    setShownChoosing(choosing);

    if (!choosing) {
      setMemberFocusRequest((count) => count + 1);
    }
  }

  useEffect(() => {
    if (memberFocusRequest > 0) {
      memberButtonRef.current?.focus();
    }
  }, [memberFocusRequest]);

  // Le back cite le membre de rattachement par `member_id` ; le formulaire le
  // garde dans `member` (son nom est affiché).
  const setServerError: UseFormSetError<ExternalFormInput> = (
    name,
    error,
    options,
  ) =>
    form.setError(
      (name as string) === 'member_id' ? 'member' : name,
      error,
      options,
    );

  const pickMember = (member: CommissionMember | null) => {
    form.setValue('member', member, { shouldDirty: true });
    form.clearErrors('member');
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // La fenêtre est rendue dans un portail : sans cet arrêt, l'envoi
    // remonterait l'arbre des composants jusqu'à un formulaire parent.
    event.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        { id: external?.id, input: toExternalInput(values) },
        {
          onSuccess: () => {
            toast.success(external ? 'Externe modifié.' : 'Externe ajouté.');
            onClose();
          },
          // 422 (membre de rattachement qui n'est plus membre, valeur trop
          // longue) : sous le champ. Externe supprimé entre-temps (404) ou
          // compte qui n'a plus le droit (403) : un nouvel essai échouerait
          // pareil, notification et fenêtre fermée.
          onError: (error) => {
            if (applyServerErrors(error, setServerError)) {
              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Cet externe n'existe plus.");
              onClose();

              return;
            }

            if (isForbiddenError(error)) {
              toast.error("Vous n'avez pas le droit de gérer les externes.");
              onClose();

              return;
            }

            toast.error("Impossible d'enregistrer l'externe. Réessayez.");
          },
        },
      ),
    )(event);
  };

  return (
    <>
      <DialogHeader className="gap-2 text-left md:pr-12">
        <DialogTitle className="text-2xl font-semibold md:text-3xl">
          {choosing
            ? 'Membre de rattachement'
            : external
              ? "Modifier l'externe"
              : 'Nouvel externe'}
        </DialogTitle>
        <DialogDescription className="text-base">
          {choosing
            ? 'Choisissez le membre auquel rattacher cet externe.'
            : "Famille d'un membre, invité ou musicien, sans compte ni pupitre."}
        </DialogDescription>
      </DialogHeader>

      {/* Masqué, et non démonté, pendant le choix du membre : la saisie et le
          téléphone (lu une fois à l'ouverture de son champ) restent. */}
      <form
        noValidate
        hidden={choosing}
        onSubmit={onSubmit}
        className="flex flex-col gap-6"
      >
        <FormField
          label="Nom"
          required
          autoComplete="off"
          maxLength={100}
          error={errors.last_name?.message}
          {...form.register('last_name')}
        />
        <FormField
          label="Prénom"
          optional
          autoComplete="off"
          maxLength={100}
          error={errors.first_name?.message}
          {...form.register('first_name')}
        />

        <div className="space-y-2">
          {/* Texte visible seulement : le groupe de boutons radio porte sa
              propre légende (« Type »), qu'un lecteur d'écran annonce. */}
          <p aria-hidden className="text-base font-semibold">
            Type<span className="text-destructive"> *</span>
          </p>
          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <SegmentedControl
                name={`${id}-type`}
                legend="Type"
                options={EXTERNAL_TYPE_OPTIONS}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          {errors.type ? (
            <p role="alert" className="text-sm text-destructive">
              {errors.type.message}
            </p>
          ) : null}
        </div>

        <Controller
          control={form.control}
          name="member"
          render={({ field }) => (
            <ExternalMemberField
              member={field.value}
              buttonRef={(element) => {
                memberButtonRef.current = element;
                field.ref(element);
              }}
              error={errors.member?.message}
              onChoose={() => onChoosingChange(true)}
              onRemove={() => {
                pickMember(null);
                setMemberFocusRequest((count) => count + 1);
              }}
            />
          )}
        />

        <Controller
          control={form.control}
          name="phone"
          render={({ field }) => (
            <PhoneField
              label="Téléphone"
              optional
              autoComplete="off"
              name={field.name}
              ref={field.ref}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.phone?.message}
            />
          )}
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
            Enregistrer
          </ActionButton>
        </DialogFooter>
      </form>

      {choosing ? (
        <MemberChooser
          label="Choisir le membre de rattachement"
          selectedId={form.getValues('member')?.id ?? null}
          onPick={(member) => {
            pickMember(member);
            onChoosingChange(false);
          }}
          onCancel={() => onChoosingChange(false)}
        />
      ) : null}
    </>
  );
}

type ExternalFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Externe à modifier ; absent pour un ajout.
  external?: External;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Fenêtre « Nouvel externe » ou « Modifier l'externe » (KAN-115, aucune
// maquette, sur le modèle de « Nouveau type de voix ») : nom et type
// obligatoires ; prénom, membre de rattachement et téléphone facultatifs.
// Feuille en bas sur mobile, fenêtre centrée dès `md`. Le membre se choisit
// dans la même fenêtre, à la place du formulaire : « Retour » ou Échap y
// ramènent sans rien changer. Le formulaire est démonté à la fermeture : il
// repart de l'externe à chaque ouverture. Pendant l'envoi, la fenêtre ne se
// ferme pas (Échap, clic à côté, croix et « Annuler » désactivés) : démonté,
// le formulaire perdrait la réponse.
export function ExternalFormDialog({
  open,
  onOpenChange,
  external,
  onCloseAutoFocus,
}: ExternalFormDialogProps) {
  const save = useSaveExternal();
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
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={save.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
        onEscapeKeyDown={(event) => {
          if (choosing) {
            event.preventDefault();
            setChoosing(false);
          }
        }}
        className={choosing ? CHOOSER_CONTENT_CLASS : FORM_CONTENT_CLASS}
      >
        <ExternalForm
          external={external}
          save={save}
          choosing={choosing}
          onChoosingChange={setChoosing}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
