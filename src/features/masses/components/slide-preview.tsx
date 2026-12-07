import type { MassSlide } from '../types';
import { SlideView } from './slide-view';

type SlidePreviewProps = {
  // Messe de la diapositive : ses images se lisent par elle (KAN-127).
  massUuid: string;
  // `undefined` : la messe n'a aucune diapositive.
  slide: MassSlide | undefined;
  loading?: boolean;
  failed?: boolean;
  caption: string;
  className?: string;
};

// Aperçu de la 1re diapositive (KAN-5, maquettes 04-Previsualisation-PPTX) :
// depuis KAN-124, la 1re diapositive enregistrée, telle que l'écran
// « Diapositives » la montre, retouches comprises. Pendant le chargement, ou si
// elles n'ont pu être lues, un cadre de même format le dit ; sans diapositive
// (messe sans rien à projeter), un cadre l'annonce.
export function SlidePreview({
  massUuid,
  slide,
  loading = false,
  failed = false,
  caption,
  className,
}: SlidePreviewProps) {
  return (
    <figure className={className}>
      {slide ? (
        <SlideView
          slide={slide}
          massUuid={massUuid}
          className="rounded-2xl shadow-lg shadow-slide/25"
        />
      ) : (
        <div
          role={loading ? 'status' : undefined}
          className="flex aspect-video items-center justify-center rounded-2xl border-2 border-dashed px-6 text-center text-muted-foreground"
        >
          {loading
            ? 'Chargement des diapositives…'
            : failed
              ? 'Impossible de charger les diapositives.'
              : "Aucune diapositive : la messe n'a encore rien à projeter."}
        </div>
      )}
      <figcaption className="mt-2 text-base text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
