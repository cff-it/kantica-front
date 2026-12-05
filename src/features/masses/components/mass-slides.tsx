import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getMassEditPath } from '@/lib/paths';

import { useMassSlides } from '../hooks/use-mass-slides';
import type { MassComposition } from '../types';
import { MassNotFound } from './mass-not-found';
import { MassSlidesHeader } from './mass-slides-header';
import { SlidesList } from './slides-list';
import { SlidesWorkspace } from './slides-workspace';

// Écran des diapositives d'une messe (KAN-124, cadrage du lot 9) : dès `lg`,
// les miniatures à gauche et la diapositive choisie au centre, avec les choix
// qu'attend une diapositive retouchée et « Réinitialiser les diapositives » ;
// sous `lg`, la consultation seule (diapositives et repères). La lecture des
// diapositives les génère la première fois, puis les accorde à la messe.
export function MassSlides({ mass }: { mass: MassComposition }) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const slides = useMassSlides(mass.uuid);

  if (slides.isError && isNotFoundError(slides.error)) {
    return <MassNotFound />;
  }

  return (
    <>
      <MassSlidesHeader
        mass={mass}
        count={slides.data?.length ?? null}
        canReset={isWeb && slides.data !== undefined}
      />
      {slides.data ? (
        slides.data.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-12 text-center">
            <p className="text-muted-foreground">
              Aucune diapositive : la messe n'a encore rien à projeter.
              Choisissez un chant et ses strophes, ou cochez « Projeter » sur
              une annonce ou une prière.
            </p>
            <Button
              asChild
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
            >
              <Link to={getMassEditPath(mass.uuid)}>Modifier la messe</Link>
            </Button>
          </div>
        ) : isWeb ? (
          <SlidesWorkspace massUuid={mass.uuid} slides={slides.data} />
        ) : (
          <SlidesList slides={slides.data} />
        )
      ) : slides.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des diapositives…
        </p>
      ) : (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(slides.error)
              ? "Votre compte n'a pas le droit de modifier cette messe."
              : 'Impossible de charger les diapositives.'}
          </p>
          {isForbiddenError(slides.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void slides.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      )}
    </>
  );
}
