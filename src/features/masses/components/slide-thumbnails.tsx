import type { Ref } from 'react';

import { cn } from '@/lib/utils';

import { getSlideBadge, getSlideTitle } from '../slides';
import type { MassSlide } from '../types';
import { SlideBadge } from './slide-badge';
import { SlideView } from './slide-view';

type SlideThumbnailsProps = {
  slides: MassSlide[];
  selectedUuid: string | null;
  onSelect: (uuid: string, index: number) => void;
  // Liste des miniatures : l'écran y rend le focus après une action
  // (`data-slide-uuid` de chaque bouton).
  listRef?: Ref<HTMLOListElement>;
};

// Miniatures des diapositives (KAN-124), dans l'ordre du diaporama : numéro,
// diapositive en petit et repère. Chacune est un bouton qui la montre au
// centre ; un lecteur d'écran entend son numéro, son surtitre et son repère.
export function SlideThumbnails({
  slides,
  selectedUuid,
  onSelect,
  listRef,
}: SlideThumbnailsProps) {
  return (
    <ol ref={listRef} aria-label="Miniatures" className="space-y-3">
      {slides.map((slide, index) => {
        const selected = slide.uuid === selectedUuid;
        const badge = getSlideBadge(slide);

        return (
          <li key={slide.uuid}>
            <button
              type="button"
              data-slide-uuid={slide.uuid}
              aria-current={selected || undefined}
              aria-label={`Diapositive ${index + 1} : ${getSlideTitle(slide)}${badge ? `, ${badge.label}` : ''}`}
              onClick={() => onSelect(slide.uuid, index)}
              className="group flex w-full items-start gap-2 rounded-lg text-left outline-none"
            >
              <span
                aria-hidden
                className={cn(
                  'w-6 shrink-0 pt-0.5 text-right text-base font-semibold tabular-nums text-muted-foreground',
                  selected && 'text-link',
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 space-y-1.5">
                <span
                  aria-hidden
                  className={cn(
                    'block overflow-hidden rounded-md ring-offset-2 ring-offset-background transition-shadow group-hover:ring-2 group-hover:ring-border group-focus-visible:ring-3 group-focus-visible:ring-ring/50',
                    selected && 'ring-3 ring-link group-hover:ring-3 group-hover:ring-link',
                  )}
                >
                  <SlideView slide={slide} />
                </span>
                <SlideBadge slide={slide} />
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
