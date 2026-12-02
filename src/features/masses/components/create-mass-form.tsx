import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, type FormEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { Button } from '@/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDebounce } from '@/hooks/use-debounce';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { isForbiddenError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import { useCreateMass } from '../hooks/use-create-mass';
import { useLiturgicalDay } from '../hooks/use-mass-readings';
import { getCreatedReadingsWarning } from '../readings';
import { massSchema, type MassFormInput } from '../schemas';
import type { Mass } from '../types';
import { getMassDefaults, toMassInput } from '../utils';
import { MassFields } from './mass-fields';

type CreateMassFormProps = {
  // Envoi en cours, de la validation à la réponse du back : la fenêtre ne se
  // ferme pas et ses boutons « Annuler » sont désactivés.
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  // Appelé après la création : la fenêtre se ferme et la modification s'ouvre.
  onCreated: (mass: Mass) => void;
  // Heure habituelle de la chorale (KAN-106), qui préremplit « Heure », ou
  // null ; `usualTimeKnown` est faux quand les réglages n'ont pas pu être lus.
  usualTime: string | null;
  usualTimeKnown: boolean;
  // Éléments du dimanche de la structure, sous « Messe dominicale ».
  sundayHint: string | null;
};

// Formulaire « Nouvelle messe » (maquettes 05-Messes-et-PPTX/{mobile,web}/
// 02-Creation-messe) : date (sélecteur natif, prochain dimanche par défaut, et
// « Dimanche prochain », KAN-106), heure (l'heure habituelle de la chorale),
// « Messe dominicale » (cochée un dimanche ou un samedi soir), nom liturgique
// et cycle, coché d'après la date. Monté à l'ouverture de la fenêtre : il
// repart toujours des valeurs par défaut.
//
// Nom liturgique (KAN-109) : l'AELF propose celui du jour choisi (le dimanche
// pour une messe dominicale du samedi) ; il remplit le champ tant qu'il est
// vide ou porte la proposition précédente : un nom tapé à la main est gardé.
// L'AELF muette ne change rien. Après la création, un avertissement dit si les
// lectures du jour n'ont pas pu être récupérées.
//
// Mobile : écran plein, « Annuler » en haut à gauche, « Créer et modifier » en
// bas (« Créer et composer » avant KAN-105, comme « Dupliquer et modifier »). Web : Date et Nom liturgique sur une ligne, boutons à droite en bas.
export function CreateMassForm({
  busy,
  onBusyChange,
  onCreated,
  usualTime,
  usualTimeKnown,
  sundayHint,
}: CreateMassFormProps) {
  const createMass = useCreateMass();
  const form = useForm<MassFormInput>({
    resolver: zodResolver(massSchema),
    defaultValues: getMassDefaults(usualTime),
  });
  const { errors } = form.formState;
  const saving = createMass.isPending;
  // Focus sur le nom à l'ouverture en web seulement : sur un téléphone, il
  // ouvrirait le clavier, qui cacherait la date, le cycle et le bouton (revue
  // de la PR). Sans lui, Radix place le focus sur le premier bouton.
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const date = useWatch({ control: form.control, name: 'date' });
  const isSundayMass = useWatch({ control: form.control, name: 'is_sunday_mass' });
  const name = useWatch({ control: form.control, name: 'liturgical_name' });
  // Date et case attendues ensemble : changer l'une puis l'autre ne demande le
  // nom qu'une fois, sans appel intermédiaire (limite commune des appels à
  // l'AELF, revue de la PR).
  const dayKey = `${date}|${isSundayMass ? '1' : '0'}`;
  const debouncedDayKey = useDebounce(dayKey, 400);
  const [debouncedDate, debouncedSunday] = debouncedDayKey.split('|');
  const day = useLiturgicalDay(debouncedDate ?? '', debouncedSunday === '1');
  const suggestion = day.data?.name ?? null;
  // Le nom proposé ne suit pas encore la date affichée, complète : délai de
  // 400 ms, ou première lecture du nom en cours (pas une relecture du même
  // jour). Une date incomplète garde son propre message d'erreur.
  const suggestionLate =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    (debouncedDayKey !== dayKey || day.isPending);
  // Lecture finie sans nom pour la date choisie (AELF muette, jour sans nom,
  // date hors des deux ans) ; pas pendant le chargement du nom suivant.
  const noSuggestion = !day.isPending && suggestion === null;
  const previousSuggestion = useRef<string | null>(null);

  useEffect(() => {
    const current = form.getValues('liturgical_name');
    // Le message « un instant » de l'envoi retenu (plus bas) tombe dès que le
    // nom suit la date affichée.
    const clearWaitingMessage = () => {
      if (form.getFieldState('liturgical_name').error?.type === 'manual') {
        form.clearErrors('liturgical_name');
      }
    };

    if (!suggestion) {
      // Le nom proposé pour l'ancienne date ne reste pas sous une date qui n'en
      // a pas (« 2e dimanche de l'Avent » pour un mercredi) : il est retiré
      // s'il n'a pas été retouché (revue de la PR).
      if (noSuggestion) {
        if (
          previousSuggestion.current !== null &&
          current === previousSuggestion.current
        ) {
          clearWaitingMessage();
          form.setValue('liturgical_name', '', {
            shouldDirty: true,
            shouldValidate: form.formState.isSubmitted,
          });
        }

        previousSuggestion.current = null;
      }

      return;
    }

    if (current.trim() === '' || current === previousSuggestion.current) {
      clearWaitingMessage();
      form.setValue('liturgical_name', suggestion, {
        shouldDirty: true,
        shouldValidate: form.formState.isSubmitted,
      });
    }

    previousSuggestion.current = suggestion;
  }, [suggestion, noSuggestion, form]);

  // Le nom suit de nouveau la date : le message « un instant » tombe, même
  // quand la nouvelle date donne le même nom (l'effet ci-dessus ne repasse
  // alors pas).
  useEffect(() => {
    if (
      !suggestionLate &&
      form.getFieldState('liturgical_name').error?.type === 'manual'
    ) {
      form.clearErrors('liturgical_name');
    }
  }, [suggestionLate, form]);

  const submit = form.handleSubmit(
    (values) => {
      // Réglages illisibles et heure laissée vide : le back met l'heure
      // habituelle, que l'écran n'a pas pu proposer.
      const keepDefaultTime =
        !usualTimeKnown && !form.getFieldState('time').isDirty;

      createMass.mutate(toMassInput(values, keepDefaultTime), {
        onSuccess: ({ mass, readings }) => {
          toast.success('Messe créée.');

          const warning = getCreatedReadingsWarning(readings);

          if (warning) {
            toast.warning(warning);
          }

          onCreated(mass);
        },
        onError: (error) => {
          onBusyChange(false);

          if (applyServerErrors(error, form.setError)) {
            return;
          }

          toast.error(
            isForbiddenError(error)
              ? "Vous n'avez pas le droit de créer une messe."
              : 'Impossible de créer la messe. Réessayez.',
          );
        },
      });
    },
    () => onBusyChange(false),
  );

  // La fenêtre est bloquée dès l'envoi, avant la validation (asynchrone) : sans
  // cela, un Échap juste après Entrée la fermerait avant le départ de la
  // requête, et la réponse se perdrait.
  // Un second appui pendant l'envoi est ignoré : sans cela, entre le clic et le
  // départ de la requête, deux messes pouvaient être créées (revue de la PR).
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (busy) {
      event.preventDefault();

      return;
    }

    // Le champ porte encore le nom proposé pour l'ancienne date : il ne part
    // pas avec la nouvelle. Le message s'efface quand le nom suit (l'effet
    // ci-dessus revalide le champ) ; un nom tapé à la main n'est pas retenu
    // (revue de la PR).
    if (
      suggestionLate &&
      previousSuggestion.current !== null &&
      form.getValues('liturgical_name') === previousSuggestion.current
    ) {
      event.preventDefault();
      form.setError(
        'liturgical_name',
        {
          type: 'manual',
          message: 'Le nom proposé se met à jour pour la nouvelle date : un instant.',
        },
        { shouldFocus: true },
      );

      return;
    }

    onBusyChange(true);
    void submit(event);
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex-1 overflow-y-auto px-6 pt-3 pb-6 lg:overflow-visible lg:p-0">
        <DialogClose asChild>
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            className="-ml-3 h-11 px-3 text-base font-semibold text-muted-foreground lg:hidden"
          >
            Annuler
          </Button>
        </DialogClose>
        <DialogHeader className="mt-4 gap-1 text-left lg:mt-0 lg:gap-2 lg:pr-12">
          <DialogTitle className="text-[34px] leading-[1.1] font-semibold lg:text-3xl lg:leading-tight">
            Nouvelle messe
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Vous choisirez les chants à l'étape suivante.
          </DialogDescription>
        </DialogHeader>
        <MassFields
          form={form}
          disabled={saving}
          autoFocusName={isWeb}
          sundayHint={sundayHint}
          nameHint={
            suggestion !== null && name === suggestion
              ? "Nom proposé par l'AELF pour ce jour."
              : null
          }
          className="mt-5 lg:mt-4"
        />
        {errors.root?.server ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {errors.root.server.message}
          </p>
        ) : null}
      </div>
      <div className="px-6 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))] lg:mt-5 lg:flex lg:justify-end lg:gap-3 lg:p-0">
        <DialogClose asChild>
          <ActionButton
            type="button"
            variant="ghost"
            disabled={busy}
            className="hidden text-muted-foreground lg:inline-flex lg:h-11 lg:w-auto"
          >
            Annuler
          </ActionButton>
        </DialogClose>
        <ActionButton
          type="submit"
          loading={busy || saving}
          className="lg:h-11 lg:w-auto lg:px-5"
        >
          Créer et modifier
        </ActionButton>
      </div>
    </form>
  );
}
