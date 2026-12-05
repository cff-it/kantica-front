import { zodResolver } from '@hookform/resolvers/zod';
import type { FormEvent } from 'react';
import { useForm, type UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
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

import { useSavePlace } from '../hooks/use-save-place';
import { placeFormSchema, type PlaceFormInput } from '../schemas';
import type { Place } from '../types';
import { getPlaceFormDefaults, toPlaceInput } from '../utils';

type PlaceFormProps = {
  place?: Place;
  save: ReturnType<typeof useSavePlace>;
  onSaved?: (place: Place) => void;
  onClose: () => void;
};

function PlaceForm({ place, save, onSaved, onClose }: PlaceFormProps) {
  const form = useForm<PlaceFormInput>({
    resolver: zodResolver(placeFormSchema),
    defaultValues: getPlaceFormDefaults(place),
  });
  const { errors } = form.formState;

  // Le back cite la latitude et la longitude à part ; l'écran n'a qu'un champ.
  const setServerError: UseFormSetError<PlaceFormInput> = (
    name,
    error,
    options,
  ) => {
    const field: string = name;

    form.setError(
      field === 'latitude' || field === 'longitude' ? 'coordinates' : name,
      error,
      options,
    );
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // La fenêtre est rendue dans un portail, mais l'envoi remonterait l'arbre
    // des composants jusqu'au formulaire de l'événement qui l'a ouverte.
    event.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        { id: place?.id, input: toPlaceInput(values) },
        {
          onSuccess: (saved) => {
            toast.success(place ? 'Lieu modifié.' : 'Lieu ajouté.');
            onSaved?.(saved);
            onClose();
          },
          // 422 (nom déjà pris, coordonnées refusées) : sous le champ. Lieu
          // supprimé entre-temps (404) ou droit retiré (403) : un nouvel essai
          // échouerait pareil, notification et fenêtre fermée.
          onError: (error) => {
            if (applyServerErrors(error, setServerError)) {
              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Ce lieu n'existe plus.");
              onClose();

              return;
            }

            if (isForbiddenError(error)) {
              toast.error("Vous n'avez pas le droit de gérer les lieux.");
              onClose();

              return;
            }

            toast.error("Impossible d'enregistrer le lieu. Réessayez.");
          },
        },
      ),
    )(event);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormField
        label="Nom"
        required
        autoComplete="off"
        maxLength={100}
        placeholder="Ex. Salle paroissiale"
        error={errors.name?.message}
        {...form.register('name')}
      />
      <FormField
        label="Adresse"
        optional
        autoComplete="off"
        maxLength={255}
        placeholder="Ex. Lot II M 85, Faravohitra, Antananarivo"
        error={errors.address?.message}
        {...form.register('address')}
      />
      <FormField
        label="Coordonnées GPS"
        optional
        autoComplete="off"
        inputMode="text"
        placeholder="-18.9137, 47.5361"
        hint={
          <p className="text-sm text-muted-foreground">
            Copiez-les depuis une carte (Google Maps : appui long sur le lieu,
            puis touchez les coordonnées). Sans elles, « Voir sur la carte »
            cherche l&apos;adresse.
          </p>
        }
        error={errors.coordinates?.message}
        {...form.register('coordinates')}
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
        <ActionButton type="submit" loading={save.isPending} className="sm:w-auto">
          {place ? 'Enregistrer' : 'Ajouter le lieu'}
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

type PlaceFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Lieu à modifier ; absent pour un ajout.
  place?: Place;
  // Lieu enregistré : le formulaire d'un événement le choisit aussitôt.
  onSaved?: (place: Place) => void;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Fenêtre « Nouveau lieu » ou « Modifier le lieu » (KAN-117, aucune maquette) :
// nom, adresse et coordonnées GPS collées depuis une carte. Ouverte depuis les
// « Réglages des événements » et depuis le formulaire d'un événement (par-dessus
// celui-ci). Démontée à la fermeture ; pendant l'envoi, elle ne se ferme pas.
export function PlaceFormDialog({
  open,
  onOpenChange,
  place,
  onSaved,
  onCloseAutoFocus,
}: PlaceFormDialogProps) {
  const save = useSavePlace();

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
        className="max-h-[92dvh] overflow-y-auto md:max-w-xl"
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            {place ? 'Modifier le lieu' : 'Nouveau lieu'}
          </DialogTitle>
          <DialogDescription className="text-base">
            {place
              ? 'Les événements qui ont lieu ici suivent la modification.'
              : 'Il sera proposé pour tous les événements.'}
          </DialogDescription>
        </DialogHeader>
        <PlaceForm
          place={place}
          save={save}
          onSaved={onSaved}
          onClose={() => onOpenChange(false)}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
