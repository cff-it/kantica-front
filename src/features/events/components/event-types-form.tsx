import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { SortableList } from '@/components/common/sortable-list';
import { UnsavedChangesDialog } from '@/components/common/unsaved-changes-dialog';
import { Button } from '@/components/ui/button';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';
import { isForbiddenError } from '@/lib/api-errors';
import { applyShownServerErrors } from '@/lib/form-errors';

import { useSaveEventTypes } from '../hooks/use-save-event-types';
import {
  EVENT_TYPES_MAX,
  eventTypesFormSchema,
  type EventTypesFormInput,
} from '../schemas';
import type { EventType } from '../types';
import {
  createEmptyEventType,
  toEventTypesFormValues,
  toEventTypesInput,
} from '../utils';
import { EventTypeCard } from './event-type-card';
import { EventTypeDot } from './event-type-dot';

const NAME_INPUT = 'input[data-type-name]';

// Erreurs du back que l'écran montre sous un champ : la liste (`types`), le
// nom, la couleur et « Masqué » d'un type. Les autres (`types.N.id` : un type
// inconnu) partent en notification.
const SHOWN_FIELD = /^types(\.\d+\.(name|color|hidden))?$/;

function getTypesCountLabel(count: number): string {
  return `${count} ${count > 1 ? 'types' : 'type'}`;
}

type EventTypesFormProps = {
  types: EventType[];
};

// Types d'événements des « Réglages des événements » (KAN-117) : les types
// dans la liste triable commune (KAN-93 : glisser-déposer, flèches, annonces),
// avec leur couleur, leur nom et « Masqué », puis « Ajouter un type » et
// « Enregistrer les types », qui envoie la liste complète dans l'ordre affiché
// (l'ordre du filtre et du formulaire d'un événement). Une saisie non
// enregistrée retient la navigation (`useUnsavedChangesGuard`).
export function EventTypesForm({ types }: EventTypesFormProps) {
  const save = useSaveEventTypes();
  const form = useForm<EventTypesFormInput>({
    resolver: zodResolver(eventTypesFormSchema),
    defaultValues: toEventTypesFormValues(types),
  });
  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = form;
  const { fields, append, move, remove } = useFieldArray({
    control,
    name: 'types',
  });
  const values = useWatch({ control, name: 'types' });
  const { blocker } = useUnsavedChangesGuard(isDirty);
  const titleId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  // Élément à focaliser une fois la liste redessinée (après un retrait).
  const focusAfterRender = useRef<(() => HTMLElement | null) | null>(null);
  // Phrase lue par les lecteurs d'écran après un ajout ou un retrait ; `tick`
  // fait relire deux phrases identiques de suite.
  const [announcement, setAnnouncement] = useState({ text: '', tick: 0 });
  const listError = errors.types?.root?.message ?? errors.types?.message;

  const announce = (text: string) =>
    setAnnouncement((previous) => ({ text, tick: previous.tick + 1 }));

  const nameOf = (index: number) =>
    values?.[index]?.name?.trim() || 'Nouveau type';

  useEffect(() => {
    const element = focusAfterRender.current?.();

    if (element) {
      focusAfterRender.current = null;
      element.focus();
    }
  }, [fields]);

  const nameInputOf = (fieldKey: string) =>
    listRef.current
      ?.querySelector(`[data-type-key="${CSS.escape(fieldKey)}"]`)
      ?.querySelector<HTMLElement>(NAME_INPUT) ?? null;

  // Ajout en bas de liste : React Hook Form donne le focus au nom du type.
  const addType = () => {
    append(createEmptyEventType(), {
      focusName: `types.${fields.length}.name`,
    });
    announce(`Type ajouté en position ${fields.length + 1}.`);
  };

  // Retrait d'un type pas encore enregistré : le focus passe au nom du type
  // voisin, ou à « Ajouter un type ».
  const removeType = (index: number) => {
    const neighbor = fields[index + 1] ?? fields[index - 1];
    const name = nameOf(index);

    focusAfterRender.current = neighbor
      ? () => nameInputOf(neighbor.id)
      : () => addButtonRef.current;
    remove(index);
    announce(`« ${name} » retiré. ${getTypesCountLabel(fields.length - 1)}.`);
  };

  const submit = handleSubmit((formValues) => {
    save.mutate(toEventTypesInput(formValues), {
      // La liste enregistrée devient l'état de départ : les types ajoutés ont
      // maintenant leur identifiant (et ne se retirent plus).
      onSuccess: (saved) => {
        form.reset(toEventTypesFormValues(saved));
        toast.success('Types enregistrés.');
      },
      onError: (error) => {
        if (isForbiddenError(error)) {
          toast.error("Vous n'avez pas le droit de gérer les événements.");

          return;
        }

        const result = applyShownServerErrors(error, form.setError, (field) =>
          SHOWN_FIELD.test(field),
        );

        if (result?.hiddenMessage) {
          toast.error(result.hiddenMessage);
        } else if (!result || result.shownCount === 0) {
          toast.error("Impossible d'enregistrer les types. Réessayez.");
        }
      },
    });
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <section aria-labelledby={titleId} className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id={titleId} className="text-3xl">
              Types d'événements
            </h2>
            <p className="text-base text-muted-foreground">
              {getTypesCountLabel(fields.length)}
            </p>
          </div>
          <p className="text-base text-muted-foreground">
            Leur ordre est celui du filtre de la liste et du formulaire d'un
            événement. Un type masqué n'est plus proposé pour un nouvel
            événement ; ceux qui le portent le gardent.
          </p>
          {listError ? (
            <p role="alert" className="text-sm text-destructive">
              {listError}
            </p>
          ) : null}
          <div ref={listRef}>
            <SortableList
              items={fields}
              getId={(field) => field.id}
              getLabel={(_field, index) => nameOf(index)}
              onMove={move}
              aria-labelledby={titleId}
              className="flex flex-col gap-3.5"
              itemClassName={() => 'rounded-2xl border bg-card p-3.5 lg:p-4'}
              previewClassName="rounded-2xl"
              renderPreview={(field) => {
                const index = fields.findIndex(({ id }) => id === field.id);

                return (
                  <span className="flex items-center gap-3 px-5 py-4 text-xl font-semibold">
                    <EventTypeDot
                      type={{ color: values?.[index]?.color ?? field.color }}
                    />
                    {nameOf(index)}
                  </span>
                );
              }}
              renderItem={(field, { index, handle, arrows }) => (
                <EventTypeCard
                  fieldKey={field.id}
                  index={index}
                  handle={handle}
                  arrows={arrows}
                  onRemove={removeType}
                />
              )}
            />
          </div>
          <Button
            ref={addButtonRef}
            type="button"
            variant="outline"
            onClick={addType}
            disabled={fields.length >= EVENT_TYPES_MAX}
            className="h-auto min-h-12 gap-2 rounded-2xl border-dashed border-primary/40 bg-transparent py-2 text-base font-semibold whitespace-normal text-link hover:bg-secondary dark:bg-transparent dark:hover:bg-secondary"
          >
            <Plus aria-hidden className="size-5" />
            Ajouter un type
          </Button>
        </section>
        <div className="sticky bottom-(--tabbar-height) z-20 -mx-4 border-t bg-background px-4 py-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
          <ActionButton
            type="submit"
            loading={save.isPending}
            className="mx-auto flex max-w-xl lg:mx-0 lg:h-11 lg:w-auto lg:px-6"
          >
            Enregistrer les types
          </ActionButton>
        </div>
        <p role="status" className="sr-only">
          {announcement.text}
          {announcement.tick % 2 === 0 ? '' : ' '}
        </p>
      </form>
      <UnsavedChangesDialog blocker={blocker} />
    </FormProvider>
  );
}
