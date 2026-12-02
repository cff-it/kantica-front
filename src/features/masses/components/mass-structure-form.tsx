import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { Plus } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import {
  FormProvider,
  useFieldArray,
  useForm,
  useWatch,
  type FieldPath,
} from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { SortableList } from '@/components/common/sortable-list';
import { UnsavedChangesDialog } from '@/components/common/unsaved-changes-dialog';
import { Button } from '@/components/ui/button';
import type { SongCategory } from '@/features/songs';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';

import { useUpdateMassStructure } from '../hooks/use-update-mass-structure';
import {
  MASS_STRUCTURE_MAX_ELEMENTS,
  massStructureSchema,
  type MassStructureFormInput,
} from '../schemas';
import {
  createEmptyElement,
  toStructureFormValues,
  toStructureInput,
} from '../structure';
import type { MassStructureElement } from '../types';
import { MassStructureElementCard } from './mass-structure-element-card';

const LABEL = 'input[data-element-label]';

// Erreurs du back que l'écran montre sous un champ : la liste (`elements`) et
// le libellé d'un élément (`elements.N.label`).
const SHOWN_FIELD = /^elements(\.\d+\.label)?$/;

type MassStructureFormProps = {
  structure: MassStructureElement[];
  // Catégories de l'ordinaire de la liturgie (KAN-95).
  categories: SongCategory[];
};

function getElementsCountLabel(count: number): string {
  return `${count} ${count > 1 ? 'éléments' : 'élément'}`;
}

// Formulaire de la structure des messes (KAN-107, « Réglages des messes ») : les
// éléments dans la liste triable commune (KAN-93 : glisser-déposer par la
// poignée, flèches, annonces, retour du focus), ajout en bas de liste et
// retrait, puis « Enregistrer la structure », qui envoie la liste complète. Les
// messes existantes ne changent pas ; une nouvelle messe recopie la structure.
// Une saisie non enregistrée retient la navigation (`useUnsavedChangesGuard`).
export function MassStructureForm({ structure, categories }: MassStructureFormProps) {
  const save = useUpdateMassStructure();
  const form = useForm<MassStructureFormInput>({
    resolver: zodResolver(massStructureSchema),
    defaultValues: toStructureFormValues(structure, categories),
  });
  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = form;
  const { fields, append, move, remove } = useFieldArray({
    control,
    name: 'elements',
  });
  const elements = useWatch({ control, name: 'elements' });
  const { blocker } = useUnsavedChangesGuard(isDirty);
  const titleId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  // Élément à focaliser une fois la liste redessinée (après un retrait).
  const focusAfterRender = useRef<(() => HTMLElement | null) | null>(null);
  // Phrase lue par les lecteurs d'écran après un ajout ou un retrait ; `tick`
  // fait relire deux phrases identiques de suite.
  const [announcement, setAnnouncement] = useState({ text: '', tick: 0 });
  const listError = errors.elements?.root?.message ?? errors.elements?.message;

  const announce = (text: string) =>
    setAnnouncement((previous) => ({ text, tick: previous.tick + 1 }));

  const nameOf = (index: number) =>
    elements?.[index]?.label?.trim() || 'Nouvel élément';

  useEffect(() => {
    const element = focusAfterRender.current?.();

    if (element) {
      focusAfterRender.current = null;
      element.focus();
    }
  }, [fields]);

  const labelOf = (fieldKey: string) =>
    listRef.current
      ?.querySelector(`[data-element-key="${CSS.escape(fieldKey)}"]`)
      ?.querySelector<HTMLElement>(LABEL) ?? null;

  // Ajout : React Hook Form donne le focus au libellé du nouvel élément.
  const addElement = () => {
    append(createEmptyElement(), { focusName: `elements.${fields.length}.label` });
    announce(`Élément ajouté en position ${fields.length + 1}.`);
  };

  // Retrait : le focus passe au libellé de l'élément voisin, ou à « Ajouter un
  // élément » quand la liste devient vide.
  const removeElement = (index: number) => {
    const neighbor = fields[index + 1] ?? fields[index - 1];
    const name = nameOf(index);

    focusAfterRender.current = neighbor
      ? () => labelOf(neighbor.id)
      : () => addButtonRef.current;
    remove(index);
    announce(`« ${name} » retiré. ${getElementsCountLabel(fields.length - 1)}.`);
  };

  const submit = handleSubmit((values) => {
    save.mutate(toStructureInput(values), {
      // La structure enregistrée devient l'état de départ : les nouveaux
      // éléments ont maintenant leur identifiant.
      onSuccess: (saved) => form.reset(toStructureFormValues(saved, categories)),
      onError: (error) => {
        if (!isAxiosError(error) || error.response?.status !== 422) {
          return;
        }

        const fieldErrors = Object.entries(
          (error.response.data as { errors?: Record<string, string[]> }).errors ?? {},
        );
        // Les erreurs que l'écran montre (un libellé, la liste) sont posées sous
        // leur champ, la première avec le focus ; les autres (un élément retiré
        // de la structure entre-temps, `elements.N.id`) n'ont pas de champ à
        // l'écran : leur raison part en notification. Les deux peuvent venir
        // ensemble (revue de la PR).
        const shown = fieldErrors.filter(([field]) => SHOWN_FIELD.test(field));
        const hiddenMessage = fieldErrors
          .filter(([field]) => !SHOWN_FIELD.test(field))
          .flatMap(([, messages]) => messages)
          .find((message) => typeof message === 'string' && message !== '');

        shown.forEach(([field, messages], index) =>
          form.setError(
            field as FieldPath<MassStructureFormInput>,
            { type: 'server', message: messages[0] },
            { shouldFocus: index === 0 },
          ),
        );

        if (hiddenMessage) {
          toast.error(hiddenMessage);
        } else if (shown.length === 0) {
          toast.error("Impossible d'enregistrer la structure. Réessayez.");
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
              Structure de messe
            </h2>
            <p className="text-base text-muted-foreground">
              {getElementsCountLabel(fields.length)}
            </p>
          </div>
          <p className="text-base text-muted-foreground">
            Une nouvelle messe recopie ces éléments, dans cet ordre ; on les
            change ensuite dans chaque messe. Les messes déjà créées ne changent
            pas.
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
              renderPreview={(field) => (
                <span className="block px-5 py-4 font-heading text-xl font-semibold lining-nums">
                  {nameOf(fields.findIndex(({ id }) => id === field.id))}
                </span>
              )}
              renderItem={(field, { index, handle, arrows }) => (
                <MassStructureElementCard
                  fieldKey={field.id}
                  index={index}
                  categories={categories}
                  handle={handle}
                  arrows={arrows}
                  onRemove={removeElement}
                />
              )}
            />
          </div>
          <Button
            ref={addButtonRef}
            type="button"
            variant="outline"
            onClick={addElement}
            disabled={fields.length >= MASS_STRUCTURE_MAX_ELEMENTS}
            className="h-auto min-h-12 gap-2 rounded-2xl border-dashed border-primary/40 bg-transparent py-2 text-base font-semibold whitespace-normal text-link hover:bg-secondary dark:bg-transparent dark:hover:bg-secondary"
          >
            <Plus aria-hidden className="size-5" />
            Ajouter un élément
          </Button>
        </section>
        <div className="sticky bottom-(--tabbar-height) z-20 -mx-4 border-t bg-background px-4 py-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
          <ActionButton
            type="submit"
            loading={save.isPending}
            className="mx-auto flex max-w-xl lg:mx-0 lg:h-11 lg:w-auto lg:px-6"
          >
            Enregistrer la structure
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
