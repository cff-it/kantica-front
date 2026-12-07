import { getSlideTitle } from '../slides';
import type { MassSlide } from '../types';
import { SlideBadge } from './slide-badge';
import { SlideView } from './slide-view';

// Mobile (KAN-124, cadrage du lot 9 : consultation seule) : les diapositives
// l'une sous l'autre, chacune avec son numéro et son repère. Les choix
// qu'attend une diapositive retouchée se font sur grand écran : un rappel le dit
// quand il y en a.
export function SlidesList({
  massUuid,
  slides,
}: {
  // Messe des diapositives : leurs images se lisent par elle (KAN-127).
  massUuid: string;
  slides: MassSlide[];
}) {
  const waiting = slides.some((slide) => slide.status !== null);

  return (
    <div className="space-y-5 px-1 pb-6">
      {waiting ? (
        <p className="rounded-xl bg-warning p-4 text-base text-warning-foreground">
          Des diapositives retouchées attendent votre choix : ouvrez cet écran
          sur un ordinateur pour les mettre à jour ou les garder.
        </p>
      ) : null}
      <ol className="space-y-5">
        {slides.map((slide, index) => (
          <li key={slide.uuid}>
            <figure>
              <SlideView
                slide={slide}
                massUuid={massUuid}
                className="rounded-xl shadow-md shadow-slide/20"
              />
              <figcaption className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-muted-foreground">
                <span>
                  <span className="sr-only">
                    {`Diapositive ${index + 1} : ${getSlideTitle(slide)}`}
                  </span>
                  <span aria-hidden className="font-semibold tabular-nums">
                    {index + 1}
                  </span>
                </span>
                <SlideBadge slide={slide} />
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </div>
  );
}
