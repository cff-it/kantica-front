import { GripVertical } from 'lucide-react';
import { useId, type ReactNode, type Ref } from 'react';

import { SortableList } from '@/components/common/sortable-list';
import { moveItem } from '@/lib/sortable';
import { cn } from '@/lib/utils';

import { getSlideBadge, getSlideTitle } from '../slides';
import type { MassSlide } from '../types';
import { SlideBadge } from './slide-badge';
import { SlideView } from './slide-view';

type SlideThumbnailsProps = {
  // Messe des diapositives : leurs images se lisent par elle (KAN-127).
  massUuid: string;
  slides: MassSlide[];
  selectedUuid: string | null;
  onSelect: (uuid: string, index: number) => void;
  // Diapositive déposée derrière `after` (`null` : au début), KAN-126.
  onMove: (slideUuid: string, after: string | null) => void;
  // Bloc des miniatures : l'écran y rend le focus après une action
  // (`data-slide-uuid` de chaque bouton).
  listRef?: Ref<HTMLDivElement>;
};

// Miniatures des diapositives (KAN-124), dans l'ordre du diaporama : numéro,
// diapositive en petit et repère. Chacune est un bouton qui la montre au
// centre ; un lecteur d'écran entend son numéro, son surtitre et son repère.
// KAN-126 : la planche se réordonne par glisser-déposer (liste triable commune,
// `SortableList`), par la poignée sous le numéro : souris, ou clavier (Espace
// ou Entrée pour saisir, flèches, Espace ou Entrée pour poser, Échap pour
// annuler). Le nouvel ordre est celui de la projection et du PPTX.
export function SlideThumbnails({
  massUuid,
  slides,
  selectedUuid,
  onSelect,
  onMove,
  listRef,
}: SlideThumbnailsProps) {
  const titleId = useId();

  return (
    <div ref={listRef}>
      <h2 id={titleId} className="sr-only">
        Miniatures
      </h2>
      <SortableList
        items={slides}
        getId={(slide) => slide.uuid}
        // Le surtitre et non le numéro, qui change avec le déplacement.
        getLabel={(slide) => getSlideTitle(slide)}
        onMove={(from, to) => {
          const ids = slides.map((slide) => slide.uuid);

          onMove(ids[from], to === 0 ? null : moveItem(ids, from, to)[to - 1]);
        }}
        aria-labelledby={titleId}
        className="space-y-3"
        previewClassName="rounded-lg bg-background"
        renderPreview={(slide) => (
          <ThumbnailRow
            number={slides.indexOf(slide) + 1}
            selected={false}
            handle={
              <span className="flex size-11 items-center justify-center text-muted-foreground">
                <GripVertical aria-hidden className="size-5" />
              </span>
            }
          >
            <ThumbnailImage
              massUuid={massUuid}
              slide={slide}
              selected={false}
            />
          </ThumbnailRow>
        )}
        renderItem={(slide, { index, handle }) => {
          const selected = slide.uuid === selectedUuid;
          const badge = getSlideBadge(slide);

          return (
            <ThumbnailRow number={index + 1} selected={selected} handle={handle}>
              <button
                type="button"
                data-slide-uuid={slide.uuid}
                aria-current={selected || undefined}
                aria-label={`Diapositive ${index + 1} : ${getSlideTitle(slide)}${badge ? `, ${badge.label}` : ''}`}
                onClick={() => onSelect(slide.uuid, index)}
                className="group block w-full space-y-1.5 rounded-lg text-left outline-none"
              >
                <ThumbnailImage
                  massUuid={massUuid}
                  slide={slide}
                  selected={selected}
                />
              </button>
            </ThumbnailRow>
          );
        }}
      />
    </div>
  );
}

type ThumbnailRowProps = {
  number: number;
  selected: boolean;
  handle: ReactNode;
  children: ReactNode;
};

// Ligne d'une miniature : à gauche, le numéro et la poignée en dessous.
function ThumbnailRow({ number, selected, handle, children }: ThumbnailRowProps) {
  return (
    <div className="flex items-start gap-1">
      <div className="flex w-11 shrink-0 flex-col items-center">
        <span
          aria-hidden
          className={cn(
            'pt-0.5 text-base font-semibold tabular-nums text-muted-foreground',
            selected && 'text-link',
          )}
        >
          {number}
        </span>
        {handle}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function ThumbnailImage({
  massUuid,
  slide,
  selected,
}: {
  massUuid: string;
  slide: MassSlide;
  selected: boolean;
}) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          'block overflow-hidden rounded-md ring-offset-2 ring-offset-background transition-shadow group-hover:ring-2 group-hover:ring-border group-focus-visible:ring-3 group-focus-visible:ring-ring/50',
          selected && 'ring-3 ring-link group-hover:ring-3 group-hover:ring-link',
        )}
      >
        <SlideView slide={slide} massUuid={massUuid} />
      </span>
      <SlideBadge slide={slide} />
    </>
  );
}
