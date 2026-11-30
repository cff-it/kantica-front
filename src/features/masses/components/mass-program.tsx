import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';

import type { MassProgram as MassProgramData } from '../types';
import { GeneratePptxButton } from './generate-pptx-button';
import {
  MassProgramMobileHeader,
  MassProgramWebHeader,
} from './mass-program-header';
import { ProgramParts } from './program-parts';
import { SlidePreview } from './slide-preview';

// Programme d'une messe (KAN-5) avec son PPTX (KAN-19), maquettes 05-Messes-et-
// PPTX/{mobile,web}/04-Previsualisation-PPTX. Une seule des deux mises en page
// est montée, selon la bascule `lg` :
// - web : en-tête avec « Générer le PPTX », aperçu de la 1re diapositive à
//   gauche, « Programme des chants » à droite ;
// - mobile : barre du haut, aperçu, liste des parties, et « Générer le PPTX »
//   fixé en bas, au-dessus de la barre d'onglets.
export function MassProgram({ program }: { program: MassProgramData }) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const firstSlide = program.slides[0];

  if (isWeb) {
    return (
      <>
        <MassProgramWebHeader program={program} />
        {/* Entre 1024 et 1280 px, deux colonnes égales : la liste garde la place
            de ses titres. Dès `xl`, les largeurs de la maquette. */}
        <div className="grid grid-cols-2 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <SlidePreview
            slide={firstSlide}
            caption="Aperçu de la 1re diapositive · format 16:9, aux couleurs de la charte"
          />
          <ProgramParts parts={program.parts} variant="web" />
        </div>
      </>
    );
  }

  return (
    <div className="pb-20">
      <MassProgramMobileHeader program={program} />
      <div className="space-y-4 px-1 pt-4">
        <SlidePreview
          slide={firstSlide}
          caption="Aperçu de la 1re diapositive · 16:9"
        />
        <ProgramParts parts={program.parts} variant="mobile" />
      </div>
      {/* Au-dessus de la barre d'onglets de `AppLayout` (`--tabbar-height`). */}
      <div className="fixed inset-x-0 bottom-(--tabbar-height) z-30 border-t bg-background px-4 py-3 lg:hidden">
        <GeneratePptxButton massId={program.id} className="mx-auto flex max-w-xl" />
      </div>
    </div>
  );
}
