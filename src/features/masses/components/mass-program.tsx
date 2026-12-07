import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';

import { useMassSlides } from '../hooks/use-mass-slides';
import type { MassProgram } from '../types';
import { DownloadPptxButton } from './download-pptx-button';
import { ProgramParts } from './program-parts';
import { SlidePreview } from './slide-preview';

// Aperçu du programme d'une messe (KAN-5) avec son PPTX (KAN-19), maquettes 05-
// Messes-et-PPTX/{mobile,web}/04-Previsualisation-PPTX : onglet « Aperçu du
// programme » de la modification depuis KAN-105, sous son en-tête. Une seule
// des deux mises en page est montée, selon la bascule `lg` :
// - web : aperçu de la 1re diapositive à gauche, « Programme des chants » à
//   droite ; « Télécharger le PPTX » est dans l'en-tête ;
// - mobile : aperçu, liste des parties, et « Télécharger le PPTX » fixé en bas,
//   au-dessus de la barre d'onglets.
// L'aperçu est celui de la 1re diapositive enregistrée (KAN-124) : leur
// lecture les génère la première fois.
export function MassProgramPreview({ program }: { program: MassProgram }) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const slides = useMassSlides(program.uuid);
  const preview = {
    massUuid: program.uuid,
    slide: slides.data?.[0],
    loading: slides.isPending,
    failed: slides.isError && !slides.data,
  };

  if (isWeb) {
    return (
      // Entre 1024 et 1280 px, deux colonnes égales : la liste garde la place
      // de ses titres. Dès `xl`, les largeurs de la maquette.
      <div className="grid grid-cols-2 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <SlidePreview
          {...preview}
          caption="Aperçu de la 1re diapositive · format 16:9, aux couleurs de la charte"
        />
        <ProgramParts parts={program.parts} variant="web" />
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="space-y-4 px-1">
        <SlidePreview
          {...preview}
          caption="Aperçu de la 1re diapositive · 16:9"
        />
        <ProgramParts parts={program.parts} variant="mobile" />
      </div>
      {/* Au-dessus de la barre d'onglets de `AppLayout` (`--tabbar-height`). */}
      <div className="fixed inset-x-0 bottom-(--tabbar-height) z-30 border-t bg-background px-4 py-3 lg:hidden">
        <DownloadPptxButton
          massUuid={program.uuid}
          className="mx-auto flex max-w-xl"
        />
      </div>
    </div>
  );
}
