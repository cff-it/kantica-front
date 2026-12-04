import { zodResolver } from '@hookform/resolvers/zod';
import { type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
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
import { findVoice } from '@/lib/voices';
import type { Voice } from '@/types';

import { useSaveVoiceType } from '../hooks/use-save-voice-type';
import { voiceTypeSchema, type VoiceTypeFormInput } from '../schemas';
import type { VoiceType } from '../types';

type VoiceTypeFormProps = {
  voiceGroup: Voice;
  // Type à renommer ; absent pour un ajout.
  voiceType?: VoiceType;
  // Enregistrement, porté par la fenêtre : elle ne se ferme pas tant qu'il est
  // en cours (voir `VoiceTypeFormDialog`).
  save: ReturnType<typeof useSaveVoiceType>;
  onClose: () => void;
};

function VoiceTypeForm({
  voiceGroup,
  voiceType,
  save,
  onClose,
}: VoiceTypeFormProps) {
  const form = useForm<VoiceTypeFormInput>({
    resolver: zodResolver(voiceTypeSchema),
    defaultValues: { name: voiceType?.name ?? '' },
  });
  const voiceLabel = findVoice(voiceGroup)?.label ?? voiceGroup;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // La fenêtre est rendue dans un portail : sans cet arrêt, l'envoi
    // remonterait l'arbre des composants jusqu'à un formulaire parent.
    event.stopPropagation();

    void form.handleSubmit((values) =>
      save.mutate(
        {
          id: voiceType?.id,
          input: { voice_group: voiceGroup, name: values.name },
        },
        {
          onSuccess: () => {
            toast.success(
              voiceType ? 'Type de voix renommé.' : 'Type de voix ajouté.',
            );
            onClose();
          },
          // 422 (nom déjà pris dans le pupitre) : sous le champ. Type
          // supprimé entre-temps (404) ou compte qui n'est plus admin (403) :
          // un nouvel essai échouerait pareil, notification et fenêtre fermée.
          onError: (error) => {
            if (applyServerErrors(error, form.setError)) {
              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Ce type de voix n'existe plus.");
              onClose();

              return;
            }

            if (isForbiddenError(error)) {
              toast.error('Seul un admin peut gérer les types de voix.');
              onClose();

              return;
            }

            toast.error("Impossible d'enregistrer le type de voix. Réessayez.");
          },
        },
      ),
    )(event);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <DialogHeader className="gap-2">
        <DialogTitle className="text-2xl font-semibold md:text-3xl">
          {voiceType ? 'Renommer le type de voix' : 'Nouveau type de voix'}
        </DialogTitle>
        <DialogDescription className="text-base">
          {voiceType
            ? `Pupitre ${voiceLabel}. Les membres qui l'ont le gardent sous son nouveau nom.`
            : `Pupitre ${voiceLabel}. Il sera proposé sur la fiche des membres de ce pupitre.`}
        </DialogDescription>
      </DialogHeader>

      <FormField
        label="Nom"
        required
        autoComplete="off"
        maxLength={50}
        error={form.formState.errors.name?.message}
        {...form.register('name')}
      />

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
  );
}

type VoiceTypeFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Pupitre du type ; absent tant que la fenêtre n'a jamais été ouverte.
  voiceGroup?: Voice;
  // Type à renommer ; absent pour un ajout.
  voiceType?: VoiceType;
  // Rend le focus au bouton qui a ouvert la fenêtre (`useReturnFocus`).
  onCloseAutoFocus?: (event: Event) => void;
};

// Fenêtre « Nouveau type de voix » ou « Renommer le type de voix » (KAN-116,
// aucune maquette, sur le modèle de « Nouvelle commission ») : le nom seul,
// dans le pupitre de la carte. Feuille en bas sur mobile, fenêtre centrée dès
// `md`. Le formulaire est démonté à la fermeture : il repart du nom du type à
// chaque ouverture. Pendant l'envoi, la fenêtre ne se ferme pas (Échap, clic à
// côté, croix et « Annuler » désactivés) : démonté, le formulaire perdrait la
// réponse.
export function VoiceTypeFormDialog({
  open,
  onOpenChange,
  voiceGroup,
  voiceType,
  onCloseAutoFocus,
}: VoiceTypeFormDialogProps) {
  const save = useSaveVoiceType();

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
      >
        {voiceGroup ? (
          <VoiceTypeForm
            voiceGroup={voiceGroup}
            voiceType={voiceType}
            save={save}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}
