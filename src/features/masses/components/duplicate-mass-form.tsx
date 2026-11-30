import { zodResolver } from '@hookform/resolvers/zod';
import { Copy } from 'lucide-react';
import { type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import {
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import { useDuplicateMass } from '../hooks/use-duplicate-mass';
import { massSchema, type MassFormInput } from '../schemas';
import type { Mass } from '../types';
import { formatDayMonth, getDuplicateDefaults } from '../utils';
import { MassFields } from './mass-fields';

const UNNAMED_MASS = 'Messe sans nom';

type DuplicateMassFormProps = {
  source: Mass;
  // Envoi en cours, de la validation à la réponse du back : la fenêtre ne se
  // ferme pas et « Annuler » est désactivé (comme « Nouvelle messe »).
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  // Appelé après la duplication : la fenêtre se ferme et la composition de la
  // copie s'ouvre (« Dupliquer et modifier »).
  onDuplicated: (copy: Mass) => void;
  // La source n'existe plus (404) : la fenêtre se ferme.
  onSourceGone: () => void;
};

// Formulaire « Dupliquer la messe » (KAN-24, maquettes 05-Messes-et-PPTX/
// {mobile,web}/05-Duplication-messe) : rappel de la source, date, nom
// liturgique et cycle, préremplis (`getDuplicateDefaults`) et modifiables.
// Mobile : feuille en bas, rappel dans un encadré avec l'icône de copie, cycle
// en boutons d'une ligne, « Dupliquer et modifier » puis « Annuler ». Web :
// fenêtre centrée de « Nouvelle messe ».
export function DuplicateMassForm({
  source,
  busy,
  onBusyChange,
  onDuplicated,
  onSourceGone,
}: DuplicateMassFormProps) {
  const duplicateMass = useDuplicateMass();
  const form = useForm<MassFormInput>({
    resolver: zodResolver(massSchema),
    defaultValues: getDuplicateDefaults(source),
  });
  const { errors } = form.formState;
  const saving = duplicateMass.isPending;
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const name = source.liturgical_name ?? UNNAMED_MASS;

  const submit = form.handleSubmit(
    (values) => {
      duplicateMass.mutate(
        { sourceId: source.id, input: values },
        {
          onSuccess: (copy) => {
            toast.success('Messe dupliquée.');
            onDuplicated(copy);
          },
          onError: (error) => {
            onBusyChange(false);

            if (applyServerErrors(error, form.setError)) {
              return;
            }

            if (isNotFoundError(error)) {
              toast.error("Cette messe n'existe plus.");
              onSourceGone();

              return;
            }

            toast.error(
              isForbiddenError(error)
                ? "Vous n'avez pas le droit de dupliquer une messe."
                : 'Impossible de dupliquer la messe. Réessayez.',
            );
          },
        },
      );
    },
    () => onBusyChange(false),
  );

  // Comme « Nouvelle messe » (revue de la PR de KAN-21) : la fenêtre est
  // bloquée dès l'envoi, avant la validation, et un second appui est ignoré.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (busy) {
      event.preventDefault();

      return;
    }

    onBusyChange(true);
    void submit(event);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col">
      <DialogHeader className="gap-0 text-left lg:gap-0.5 lg:pr-12">
        <DialogTitle className="text-[28px] leading-tight font-semibold lg:text-3xl">
          Dupliquer la messe
        </DialogTitle>
        {isWeb ? (
          <DialogDescription className="text-base text-muted-foreground">
            À partir de « <span className="lining-nums">{name}</span> » : les
            cantiques et l'ordre des sections sont repris.
          </DialogDescription>
        ) : (
          <div className="mt-2.5 flex items-center gap-3.5 rounded-2xl bg-muted px-4 py-2.5 dark:bg-secondary">
            <Copy aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <DialogDescription className="text-base leading-snug text-foreground">
              À partir de{' '}
              <strong className="font-semibold lining-nums">{name}</strong>{' '}
              <span className="whitespace-nowrap">
                ({formatDayMonth(source.date)}).
              </span>{' '}
              Les cantiques et l'ordre des sections sont repris.
            </DialogDescription>
          </div>
        )}
      </DialogHeader>
      <MassFields
        form={form}
        disabled={saving}
        autoFocusName={isWeb}
        compactCycle
        className="mt-4 gap-4 lg:mt-3.5"
      />
      {errors.root?.server ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {errors.root.server.message}
        </p>
      ) : null}
      <div className="mt-4 flex flex-col gap-1.5 lg:mt-5 lg:flex-row-reverse lg:justify-start lg:gap-3">
        <ActionButton
          type="submit"
          loading={busy || saving}
          className="lg:h-11 lg:w-auto lg:px-5"
        >
          Dupliquer et modifier
        </ActionButton>
        <DialogClose asChild>
          <ActionButton
            type="button"
            variant="ghost"
            disabled={busy}
            className="h-11 text-muted-foreground lg:w-auto"
          >
            Annuler
          </ActionButton>
        </DialogClose>
      </div>
    </form>
  );
}
