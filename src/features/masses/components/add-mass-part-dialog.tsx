import { useId, useState } from 'react';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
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
} from '@/components/ui/dialog';

import { getCompositionErrorMessage } from '../composition';
import {
  MASS_ELEMENT_KIND_OPTIONS,
  getElementKindOption,
  isSongKind,
} from '../elements';
import { useAddMassPart } from '../hooks/use-mass-parts';
import { useMassStructure } from '../hooks/use-mass-structure';
import type { AddMassPartInput, MassElementKind } from '../types';
import { PartIcon } from './part-icon';

const NEW = 'new';

type AddMassPartDialogProps = {
  massUuid: string;
  // Identifiants des éléments déjà dans la messe : l'élément ajouté est celui
  // que la réponse donne en plus, et non le dernier de la liste (une autre
  // personne a pu ajouter ou déplacer un élément entre-temps, revue de la PR).
  partIds: number[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Élément ajouté : l'écran le montre.
  onAdded: (partId: number) => void;
};

// « Ajouter un élément » à une messe (KAN-107) : un élément de la structure de
// la chorale (« Gloria » retiré d'une messe de semaine, une seconde
// « Communion »), ou un nouvel élément (libellé et type). Il prend la dernière
// place ; on le déplace ensuite. Feuille en bas sur mobile, fenêtre centrée dès
// `md`. Ne se ferme pas pendant l'envoi.
export function AddMassPartDialog({
  massUuid,
  partIds,
  open,
  onOpenChange,
  onAdded,
}: AddMassPartDialogProps) {
  const structure = useMassStructure({ enabled: open });
  const add = useAddMassPart(massUuid);
  const ids = useId();
  const [choice, setChoice] = useState<string>(NEW);
  const [label, setLabel] = useState('');
  const [kind, setKind] = useState<MassElementKind>('annonce');
  const [submitted, setSubmitted] = useState(false);
  const elements = structure.data ?? [];
  const chosen = elements.find((element) => String(element.id) === choice);
  // Un élément coché qui n'est plus dans la structure relue (retiré par un
  // autre admin entre-temps) : retour à « Nouvel élément », pour que « Ajouter »
  // ne reste pas sans effet (revue de la PR).
  const selected = chosen ? choice : NEW;
  const labelError =
    selected === NEW && submitted && label.trim() === ''
      ? 'Le libellé est obligatoire.'
      : undefined;

  const reset = () => {
    setChoice(NEW);
    setLabel('');
    setKind('annonce');
    setSubmitted(false);
  };

  const submit = () => {
    setSubmitted(true);

    if (add.isPending || (!chosen && label.trim() === '')) {
      return;
    }

    const input: AddMassPartInput = chosen
      ? {
          label: chosen.label,
          kind: chosen.kind,
          category_id: chosen.category?.id ?? null,
          allows_song: chosen.allows_song,
          allows_text: chosen.allows_text,
          // La lecture du jour de l'élément repris (KAN-109)
          reading: chosen.reading,
        }
      : {
          label: label.trim(),
          kind,
          category_id: null,
          // Ce qu'accepte un nouvel élément suit son type, comme dans la
          // structure (`toStructureInput` ; le back l'y ramène aussi) : un chant
          // reçoit un chant, un autre élément un texte (revue de la PR).
          allows_song: isSongKind(kind),
          allows_text: !isSongKind(kind),
        };

    const known = new Set(partIds);

    add.mutate(input, {
      onSuccess: (mass) => {
        // Les éléments nouveaux de la réponse : le nôtre porte notre libellé
        // (un autre ajouté au même moment aussi, rarement : l'un vaut l'autre).
        const created = mass.parts.filter((part) => !known.has(part.id));
        const added =
          created.find((part) => part.label === input.label) ?? created.at(-1);

        toast.success(`« ${input.label} » ajouté en fin de messe.`);
        onOpenChange(false);
        reset();

        if (added) {
          onAdded(added.id);
        }
      },
      onError: (error) =>
        toast.error(
          getCompositionErrorMessage(
            error,
            'label',
            "Impossible d'ajouter l'élément. Réessayez.",
          ),
        ),
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && add.isPending) {
          return;
        }

        onOpenChange(next);

        if (!next) {
          reset();
        }
      }}
    >
      <SheetDialogContent>
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Ajouter un élément
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Il prend la dernière place : déplacez-le ensuite.
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="flex min-h-0 flex-col gap-4"
        >
          <fieldset className="min-h-0 space-y-1 overflow-y-auto md:max-h-80">
            <legend className="mb-2 text-sm font-semibold">
              Élément de la structure, ou nouveau
            </legend>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 has-checked:bg-secondary has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
              <input
                type="radio"
                name={`${ids}-choice`}
                value={NEW}
                checked={selected === NEW}
                onChange={() => setChoice(NEW)}
                className="size-5 accent-primary"
              />
              <span className="font-semibold">Nouvel élément</span>
            </label>
            {elements.map((element) => (
              <label
                key={element.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 has-checked:bg-secondary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
              >
                <input
                  type="radio"
                  name={`${ids}-choice`}
                  value={String(element.id)}
                  checked={selected === String(element.id)}
                  onChange={() => setChoice(String(element.id))}
                  className="size-5 accent-primary"
                />
                <PartIcon kind={element.kind} filled={false} />
                <span className="min-w-0 flex-1">
                  {element.label}
                  <span className="text-muted-foreground">
                    {' '}
                    · {getElementKindOption(element.kind).label}
                  </span>
                </span>
              </label>
            ))}
            {structure.isPending ||
            (structure.isError && !structure.data && structure.isFetching) ? (
              <p role="status" className="px-2 py-2 text-muted-foreground">
                Chargement de la structure…
              </p>
            ) : structure.isError && !structure.data ? (
              // Lue à l'ouverture seulement : sans « Réessayer », un échec
              // laisserait « Nouvel élément » seul jusqu'à la fermeture (revue
              // de la PR).
              <div
                role="alert"
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-2 py-2"
              >
                <p className="text-destructive">
                  Impossible de charger la structure.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-xl px-5 text-base font-semibold"
                  onClick={() => void structure.refetch()}
                >
                  Réessayer
                </Button>
              </div>
            ) : null}
          </fieldset>
          {selected === NEW ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                label="Libellé"
                value={label}
                maxLength={100}
                placeholder="Annonces, Bénédiction…"
                error={labelError}
                onChange={(event) => setLabel(event.target.value)}
              />
              <div className="space-y-2">
                <label htmlFor={`${ids}-kind`} className="text-base font-semibold">
                  Type
                </label>
                <select
                  id={`${ids}-kind`}
                  value={kind}
                  onChange={(event) => setKind(event.target.value as MassElementKind)}
                  className="h-12 w-full cursor-pointer rounded-xl border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 dark:scheme-dark"
                >
                  {MASS_ELEMENT_KIND_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}
          <DialogFooter className="gap-3 sm:items-center">
            <DialogClose asChild>
              <ActionButton
                type="button"
                variant="ghost"
                disabled={add.isPending}
                className="text-muted-foreground sm:w-auto"
              >
                Annuler
              </ActionButton>
            </DialogClose>
            <ActionButton type="submit" loading={add.isPending} className="sm:w-auto">
              Ajouter
            </ActionButton>
          </DialogFooter>
        </form>
      </SheetDialogContent>
    </Dialog>
  );
}
