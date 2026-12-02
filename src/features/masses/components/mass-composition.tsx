import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { SortableList } from '@/components/common/sortable-list';
import { Button } from '@/components/ui/button';
import { SongPickerDialog, type SongListItem } from '@/features/songs';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { moveItem } from '@/lib/sortable';
import { cn } from '@/lib/utils';

import { getCompositionErrorMessage, getPartLabel } from '../composition';
import { useAssignMassSong } from '../hooks/use-assign-mass-song';
import { useMassPartDrafts } from '../hooks/use-mass-part-drafts';
import { useRemoveMassPart, useSetMassPartOrder } from '../hooks/use-mass-parts';
import { useRemoveMassSong } from '../hooks/use-remove-mass-song';
import type { MassComposition as MassCompositionData, MassPart } from '../types';
import { AddMassPartDialog } from './add-mass-part-dialog';
import { MassPartDetails } from './mass-part-details';
import { MassPartHeading } from './mass-part-heading';
import { RemoveMassPartDialog } from './remove-mass-part-dialog';
import { RemoveMassSongDialog } from './remove-mass-song-dialog';

type LayoutProps = {
  mass: MassCompositionData;
  onMove: (from: number, to: number) => void;
  onChoose: (part: MassPart) => void;
  onRemove: (part: MassPart) => void;
  onRemoveElement: (part: MassPart) => void;
};

const ADD_BUTTON_CLASS =
  'h-auto min-h-12 w-full gap-2 rounded-2xl border-dashed border-primary/40 bg-transparent py-2 text-base font-semibold whitespace-normal text-link hover:bg-secondary dark:bg-transparent dark:hover:bg-secondary';

// Web (dès `lg`, maquette web 03-Composition-messe) : les éléments à gauche,
// dans la liste triable commune (KAN-93, KAN-107 : poignée, flèches), l'élément
// choisi à droite (le premier à l'ouverture), avec son chant ou son texte, son
// libellé et son retrait. « Ajouter un élément » sous la liste.
function WebComposition({
  mass,
  selectedId,
  onSelect,
  onAdd,
  ...actions
}: LayoutProps & {
  selectedId: number | null;
  onSelect: (id: number) => void;
  onAdd: () => void;
}) {
  const selectedIndex = Math.max(
    0,
    mass.parts.findIndex((part) => part.id === selectedId),
  );
  const selected = mass.parts[selectedIndex];

  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-6">
      <div className="space-y-3">
        <SortableList
          items={mass.parts}
          getId={(part) => String(part.id)}
          getLabel={(part, index) => getPartLabel(part, index)}
          onMove={actions.onMove}
          className="space-y-2"
          itemClassName={(part) =>
            cn(
              'flex items-center gap-1 rounded-2xl border bg-card px-1 transition-colors hover:border-primary/60',
              part.id === selected?.id &&
                'border-primary ring-1 ring-primary hover:border-primary',
            )
          }
          previewClassName="rounded-2xl"
          renderItem={(part, { index, handle, arrows }) => (
            <>
              {handle}
              <button
                type="button"
                aria-current={part.id === selected?.id || undefined}
                onClick={() => onSelect(part.id)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <MassPartHeading part={part} index={index} />
              </button>
              <div className="flex shrink-0">{arrows}</div>
            </>
          )}
        />
        <Button type="button" variant="outline" onClick={onAdd} className={ADD_BUTTON_CLASS}>
          <Plus aria-hidden className="size-5" />
          Ajouter un élément
        </Button>
      </div>
      {selected ? (
        <section
          aria-label={`Élément « ${getPartLabel(selected, selectedIndex)} »`}
          className="sticky top-6 rounded-3xl border bg-card p-7"
        >
          <MassPartDetails
            massUuid={mass.uuid}
            part={selected}
            index={selectedIndex}
            variant="panel"
            onChoose={() => actions.onChoose(selected)}
            onRemove={() => actions.onRemove(selected)}
            onRemoveElement={() => actions.onRemoveElement(selected)}
          />
        </section>
      ) : null}
    </div>
  );
}

// Mobile (sous `lg`, maquette mobile 03-Composition-messe) : une carte par
// élément, dans la liste triable commune, en accordéon (une seule dépliée à la
// fois, encadrée en bleu). La carte dépliée montre le chant ou le texte de
// l'élément, son libellé et son retrait. « Ajouter un élément » sous la liste.
function MobileComposition({
  mass,
  expandedId,
  onToggle,
  onAdd,
  ...actions
}: LayoutProps & {
  expandedId: number | null;
  onToggle: (id: number) => void;
  onAdd: () => void;
}) {
  return (
    <div className="-mx-4 space-y-3 border-t bg-muted/50 px-4 pt-4 pb-6">
      <SortableList
        items={mass.parts}
        getId={(part) => String(part.id)}
        getLabel={(part, index) => getPartLabel(part, index)}
        onMove={actions.onMove}
        className="space-y-3"
        itemClassName={(part) =>
          cn(
            'rounded-2xl border bg-card',
            part.id === expandedId && 'border-primary ring-1 ring-primary',
          )
        }
        previewClassName="rounded-2xl"
        renderItem={(part, { index, handle, arrows }) => {
          const expanded = part.id === expandedId;
          const panelId = `mass-part-${part.id}`;

          return (
            <>
              <div className="flex items-center gap-1 px-1">
                {handle}
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => onToggle(part.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <MassPartHeading part={part} index={index} />
                  {expanded ? (
                    <ChevronUp aria-hidden className="size-6 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown aria-hidden className="size-6 shrink-0 text-muted-foreground" />
                  )}
                </button>
                <div className="flex shrink-0 flex-col">{arrows}</div>
              </div>
              {expanded ? (
                <div id={panelId} className="px-4 pb-4">
                  <MassPartDetails
                    massUuid={mass.uuid}
                    part={part}
                    index={index}
                    variant="card"
                    onChoose={() => actions.onChoose(part)}
                    onRemove={() => actions.onRemove(part)}
                    onRemoveElement={() => actions.onRemoveElement(part)}
                  />
                </div>
              ) : null}
            </>
          );
        }}
      />
      <Button type="button" variant="outline" onClick={onAdd} className={ADD_BUTTON_CLASS}>
        <Plus aria-hidden className="size-5" />
        Ajouter un élément
      </Button>
    </div>
  );
}

// Composition d'une messe (KAN-7, KAN-17 ; éléments de KAN-107), vue
// « Composition » de la modification (KAN-105, `MassEdit`, qui porte l'en-tête) :
// les éléments dans leur ordre, déplacés par glisser-déposer ou flèches ; le
// chant de chaque élément qui en accepte un (`SongPickerDialog` du répertoire)
// et l'ordre de ses strophes ; le libellé et le texte de chaque élément ; ajout
// (« Ajouter un élément ») et retrait d'éléments. Une seule des deux mises en
// page est montée, selon la bascule `lg`.
export function MassComposition({ mass }: { mass: MassCompositionData }) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const assign = useAssignMassSong(mass.uuid);
  const remove = useRemoveMassSong(mass.uuid);
  const removeElement = useRemoveMassPart(mass.uuid);
  const drafts = useMassPartDrafts();
  const reorder = useSetMassPartOrder(mass.uuid);
  const [selectedId, setSelectedId] = useState<number | null>(
    mass.parts[0]?.id ?? null,
  );
  // Mobile : le premier élément qui a un chant est déplié à l'ouverture, comme
  // sur la maquette.
  const [expandedId, setExpandedId] = useState<number | null>(
    mass.parts.find((part) => part.song !== null)?.id ?? null,
  );
  const [pickerPartId, setPickerPartId] = useState<number | null>(null);
  const [removePartId, setRemovePartId] = useState<number | null>(null);
  const [removeElementId, setRemoveElementId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  const pickerIndex = mass.parts.findIndex((part) => part.id === pickerPartId);
  const pickerPart = pickerIndex >= 0 ? mass.parts[pickerIndex] : null;
  const removeIndex = mass.parts.findIndex((part) => part.id === removePartId);
  const removePart = removeIndex >= 0 ? mass.parts[removeIndex] : null;
  const elementIndex = mass.parts.findIndex((part) => part.id === removeElementId);
  const elementToRemove = elementIndex >= 0 ? mass.parts[elementIndex] : null;

  const chooseSong = (song: SongListItem) => {
    if (!pickerPart) {
      return;
    }

    // Le chant déjà choisi : rien à envoyer (revue de la PR de KAN-7).
    if (song.id === pickerPart.song?.id) {
      setPickerPartId(null);

      return;
    }

    const partName = getPartLabel(pickerPart, pickerIndex);

    assign.mutate(
      { partId: pickerPart.id, songId: song.id },
      {
        onSuccess: () => {
          toast.success(`« ${song.title} » : ${partName}.`);
          setPickerPartId(null);
          setSelectedId(pickerPart.id);
          setExpandedId(pickerPart.id);
        },
        onError: (error) => {
          toast.error(
            getCompositionErrorMessage(
              error,
              'song_id',
              'Impossible de choisir ce chant. Réessayez.',
            ),
          );

          // Un nouvel essai échouerait pareil : la fenêtre se ferme.
          if (isNotFoundError(error) || isForbiddenError(error)) {
            setPickerPartId(null);
          }
        },
      },
    );
  };

  const confirmRemove = () => {
    if (!removePart) {
      return;
    }

    remove.mutate(removePart.id, {
      onSuccess: () => {
        toast.success(`Chant retiré : ${getPartLabel(removePart, removeIndex)}.`);
        setRemovePartId(null);
      },
      onError: (error) => {
        toast.error(
          getCompositionErrorMessage(
            error,
            'part',
            'Impossible de retirer ce chant. Réessayez.',
          ),
        );

        if (isNotFoundError(error) || isForbiddenError(error)) {
          setRemovePartId(null);
        }
      },
    });
  };

  // Retrait d'un élément (KAN-107) : l'élément voisin est montré à sa place.
  const confirmRemoveElement = () => {
    if (!elementToRemove) {
      return;
    }

    const label = getPartLabel(elementToRemove, elementIndex);
    const neighbor = mass.parts[elementIndex + 1] ?? mass.parts[elementIndex - 1];

    removeElement.mutate(elementToRemove.id, {
      onSuccess: () => {
        // Sa saisie non enregistrée part avec lui.
        drafts.set(elementToRemove.id, null);
        toast.success(`« ${label} » retiré de la messe.`);
        setRemoveElementId(null);
        setSelectedId(neighbor?.id ?? null);
        setExpandedId(null);
      },
      onError: (error) => {
        toast.error(
          getCompositionErrorMessage(
            error,
            'part',
            "Impossible de retirer l'élément. Réessayez.",
          ),
        );

        if (isNotFoundError(error) || isForbiddenError(error)) {
          setRemoveElementId(null);
        }
      },
    });
  };

  // Déplacement (glisser-déposer, flèches) : la liste complète part, et l'écran
  // change tout de suite (`useSetMassPartOrder`).
  const move = (from: number, to: number) => {
    reorder.mutate(moveItem(mass.parts, from, to).map((part) => part.id), {
      onError: (error) =>
        toast.error(
          getCompositionErrorMessage(
            error,
            'part_ids',
            "Impossible de déplacer l'élément. Réessayez.",
          ),
        ),
    });
  };

  const layoutProps: LayoutProps = {
    mass,
    onMove: move,
    onChoose: (part) => setPickerPartId(part.id),
    onRemove: (part) => setRemovePartId(part.id),
    onRemoveElement: (part) => setRemoveElementId(part.id),
  };

  return (
    <>
      {isWeb ? (
        <WebComposition
          {...layoutProps}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onAdd={() => setAdding(true)}
        />
      ) : (
        <MobileComposition
          {...layoutProps}
          expandedId={expandedId}
          onToggle={(id) =>
            setExpandedId((current) => (current === id ? null : id))
          }
          onAdd={() => setAdding(true)}
        />
      )}
      <SongPickerDialog
        open={pickerPart !== null}
        onOpenChange={(open) => {
          if (!open && !assign.isPending) {
            setPickerPartId(null);
          }
        }}
        description={pickerPart ? getPartLabel(pickerPart, pickerIndex) : ''}
        // Suggestions (KAN-108) : la catégorie de l'élément et le temps de la
        // messe
        suggestFor={
          pickerPart
            ? { categoryId: pickerPart.category_id, season: mass.liturgical_season }
            : undefined
        }
        currentSongId={pickerPart?.song?.id ?? null}
        pending={assign.isPending}
        onSelect={chooseSong}
      />
      <RemoveMassSongDialog
        songTitle={removePart?.song?.title ?? null}
        partName={removePart ? getPartLabel(removePart, removeIndex) : ''}
        pending={remove.isPending}
        onConfirm={confirmRemove}
        onOpenChange={(open) => {
          if (!open) {
            setRemovePartId(null);
          }
        }}
      />
      <RemoveMassPartDialog
        label={elementToRemove ? getPartLabel(elementToRemove, elementIndex) : null}
        hasContent={Boolean(elementToRemove?.song || elementToRemove?.text)}
        pending={removeElement.isPending}
        onConfirm={confirmRemoveElement}
        onOpenChange={(open) => {
          if (!open) {
            setRemoveElementId(null);
          }
        }}
      />
      <AddMassPartDialog
        massUuid={mass.uuid}
        partIds={mass.parts.map((part) => part.id)}
        open={adding}
        onOpenChange={setAdding}
        onAdded={(partId) => {
          setSelectedId(partId);
          setExpandedId(partId);
        }}
      />
    </>
  );
}
