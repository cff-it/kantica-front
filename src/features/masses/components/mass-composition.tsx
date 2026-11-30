import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { SongPickerDialog, type SongListItem } from '@/features/songs';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { cn } from '@/lib/utils';

import { getCompositionErrorMessage } from '../composition';
import { useAssignMassSong } from '../hooks/use-assign-mass-song';
import { useRemoveMassSong } from '../hooks/use-remove-mass-song';
import type { MassComposition as MassCompositionData, MassPart } from '../types';
import { MassCompositionHeader } from './mass-composition-header';
import { MassPartDetails } from './mass-part-details';
import { MassPartHeading } from './mass-part-heading';
import { PreviewProgramBar } from './preview-program-link';
import { RemoveMassSongDialog } from './remove-mass-song-dialog';

type LayoutProps = {
  mass: MassCompositionData;
  onChoose: (part: MassPart) => void;
  onRemove: (part: MassPart) => void;
};

function getPartName(part: MassPart, index: number): string {
  return part.type?.name ?? `Partie ${index + 1}`;
}

// Web (dès `lg`, maquette web 03-Composition-messe) : les parties à gauche, la
// partie choisie à droite (la première à l'ouverture). Choisir une carte
// l'affiche dans le panneau ; une partie vide y propose « Choisir un cantique ».
function WebComposition({
  mass,
  selectedId,
  onSelect,
  onChoose,
  onRemove,
}: LayoutProps & { selectedId: number | null; onSelect: (id: number) => void }) {
  const selectedIndex = Math.max(
    0,
    mass.parts.findIndex((part) => part.id === selectedId),
  );
  const selected = mass.parts[selectedIndex];

  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-6">
      <ul className="space-y-2">
        {mass.parts.map((part, index) => {
          const current = part.id === selected?.id;

          return (
            <li key={part.id}>
              <button
                type="button"
                aria-current={current || undefined}
                onClick={() => onSelect(part.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl border bg-card px-4 py-2.5 text-left outline-none transition-colors hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50',
                  current && 'border-primary ring-1 ring-primary hover:border-primary',
                )}
              >
                <MassPartHeading part={part} index={index} />
              </button>
            </li>
          );
        })}
      </ul>
      {selected ? (
        <section
          aria-label={`Partie « ${getPartName(selected, selectedIndex)} »`}
          className="sticky top-6 rounded-3xl border bg-card p-7"
        >
          <MassPartDetails
            massId={mass.id}
            part={selected}
            index={selectedIndex}
            variant="panel"
            onChoose={() => onChoose(selected)}
            onRemove={() => onRemove(selected)}
          />
        </section>
      ) : null}
    </div>
  );
}

// Mobile (sous `lg`, maquette mobile 03-Composition-messe) : une carte par
// partie, en accordéon (une seule dépliée à la fois, encadrée en bleu). Une
// partie vide ouvre directement le choix du cantique.
function MobileComposition({
  mass,
  expandedId,
  onToggle,
  onChoose,
  onRemove,
}: LayoutProps & { expandedId: number | null; onToggle: (id: number) => void }) {
  return (
    // `pb-24` : la bande grise passe sous « Prévisualiser le programme », fixé en
    // bas de l'écran, sans que la dernière partie soit cachée.
    <div className="-mx-4 border-t bg-muted/50 px-4 pt-4 pb-24">
      <ul className="space-y-3">
        {mass.parts.map((part, index) => {
          const expanded = part.song !== null && part.id === expandedId;
          const panelId = `mass-part-${part.id}`;

          return (
            <li
              key={part.id}
              className={cn(
                'rounded-2xl border bg-card',
                expanded && 'border-primary ring-1 ring-primary',
              )}
            >
              <button
                type="button"
                aria-expanded={part.song ? expanded : undefined}
                aria-controls={part.song ? panelId : undefined}
                onClick={() => (part.song ? onToggle(part.id) : onChoose(part))}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <MassPartHeading part={part} index={index} />
                {part.song ? (
                  expanded ? (
                    <ChevronUp aria-hidden className="size-6 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown aria-hidden className="size-6 shrink-0 text-muted-foreground" />
                  )
                ) : null}
              </button>
              {expanded ? (
                <div id={panelId} className="px-4 pb-4">
                  <MassPartDetails
                    massId={mass.id}
                    part={part}
                    index={index}
                    variant="card"
                    onChoose={() => onChoose(part)}
                    onRemove={() => onRemove(part)}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Composition d'une messe (KAN-7 et KAN-17) : en-tête, parties dans l'ordre
// liturgique, choix du cantique de chaque partie (`SongPickerDialog` du
// répertoire), ordre de chant de ses sections, et retrait. Une seule des deux
// mises en page est montée, selon la bascule `lg`.
export function MassComposition({ mass }: { mass: MassCompositionData }) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const assign = useAssignMassSong(mass.id);
  const remove = useRemoveMassSong(mass.id);
  const [selectedId, setSelectedId] = useState<number | null>(
    mass.parts[0]?.id ?? null,
  );
  // Mobile : la première partie qui a un cantique est dépliée à l'ouverture,
  // comme sur la maquette.
  const [expandedId, setExpandedId] = useState<number | null>(
    mass.parts.find((part) => part.song !== null)?.id ?? null,
  );
  const [pickerPartId, setPickerPartId] = useState<number | null>(null);
  const [removePartId, setRemovePartId] = useState<number | null>(null);

  const pickerIndex = mass.parts.findIndex((part) => part.id === pickerPartId);
  const pickerPart = pickerIndex >= 0 ? mass.parts[pickerIndex] : null;
  const removeIndex = mass.parts.findIndex((part) => part.id === removePartId);
  const removePart = removeIndex >= 0 ? mass.parts[removeIndex] : null;

  const chooseSong = (song: SongListItem) => {
    if (!pickerPart) {
      return;
    }

    // Le cantique déjà choisi : rien à envoyer (revue de la PR).
    if (song.id === pickerPart.song?.id) {
      setPickerPartId(null);

      return;
    }

    const partName = getPartName(pickerPart, pickerIndex);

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
              'Impossible de choisir ce cantique. Réessayez.',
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
        toast.success(`Cantique retiré : ${getPartName(removePart, removeIndex)}.`);
        setRemovePartId(null);
      },
      onError: (error) => {
        toast.error(
          getCompositionErrorMessage(
            error,
            'part',
            'Impossible de retirer ce cantique. Réessayez.',
          ),
        );

        if (isNotFoundError(error) || isForbiddenError(error)) {
          setRemovePartId(null);
        }
      },
    });
  };

  const layoutProps: LayoutProps = {
    mass,
    onChoose: (part) => setPickerPartId(part.id),
    onRemove: (part) => setRemovePartId(part.id),
  };

  return (
    <>
      <MassCompositionHeader mass={mass} />
      {isWeb ? (
        <WebComposition
          {...layoutProps}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      ) : (
        <>
          <MobileComposition
            {...layoutProps}
            expandedId={expandedId}
            onToggle={(id) =>
              setExpandedId((current) => (current === id ? null : id))
            }
          />
          <PreviewProgramBar massId={mass.id} />
        </>
      )}
      <SongPickerDialog
        open={pickerPart !== null}
        onOpenChange={(open) => {
          if (!open && !assign.isPending) {
            setPickerPartId(null);
          }
        }}
        description={
          pickerPart ? `${pickerIndex + 1} · ${getPartName(pickerPart, pickerIndex)}` : ''
        }
        currentSongId={pickerPart?.song?.id ?? null}
        pending={assign.isPending}
        onSelect={chooseSong}
      />
      <RemoveMassSongDialog
        songTitle={removePart?.song?.title ?? null}
        partName={removePart ? getPartName(removePart, removeIndex) : ''}
        pending={remove.isPending}
        onConfirm={confirmRemove}
        onOpenChange={(open) => {
          if (!open) {
            setRemovePartId(null);
          }
        }}
      />
    </>
  );
}
