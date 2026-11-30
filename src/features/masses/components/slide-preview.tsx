import logo from '@/assets/brand/logo-cff.png';
import { cn } from '@/lib/utils';

import { toSlideUnits } from '../program';
import type { MassProgramSlide } from '../types';

type SlidePreviewProps = {
  slide: MassProgramSlide | undefined;
  caption: string;
  className?: string;
};

// Aperçu de la 1re diapositive du PPTX (KAN-5, maquettes 04-Previsualisation-
// PPTX) : le gabarit du fichier (fond bleu nuit, surtitre doré en capitales,
// paroles en Cormorant Garamond blanc, logo en haut à droite), à l'échelle de
// sa largeur. Les positions et tailles sont celles du PPTX (MassSlideDeck du
// back), en part de la largeur de la diapositive (`cqw`), et la taille des
// paroles est celle que le back a choisie pour cette diapositive. Sans
// diapositive (messe sans cantique), un cadre l'annonce.
export function SlidePreview({ slide, caption, className }: SlidePreviewProps) {
  return (
    <figure className={className}>
      {slide ? (
        <div className="@container relative aspect-video overflow-hidden rounded-2xl bg-slide text-slide-foreground shadow-lg shadow-slide/25">
          <img
            src={logo}
            alt=""
            width={543}
            height={487}
            className="absolute top-[2.27cqw] right-[2.97cqw] h-auto w-[8.125cqw]"
          />
          <p
            className="absolute top-[12.05cqw] left-[7.03cqw] font-bold tracking-[0.1em] text-slide-label uppercase leading-none"
            style={{ fontSize: toSlideUnits(20) }}
          >
            {slide.label}
          </p>
          <div
            className="absolute top-[16.75cqw] right-[7.03cqw] left-[7.03cqw] font-heading leading-[1.335] wrap-break-word lining-nums"
            style={{ fontSize: toSlideUnits(slide.font_size) }}
          >
            {slide.lines.map((line, index) => (
              // Les lignes ne bougent jamais : leur rang suffit. Une ligne vide
              // garde la hauteur d'une ligne, comme dans le PPTX.
              <p key={index} className={cn(line === '' && 'h-[1lh]')}>
                {line}
              </p>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-2xl border-2 border-dashed px-6 text-center text-muted-foreground">
          Aucune diapositive : la messe n'a encore aucun cantique à projeter.
        </div>
      )}
      <figcaption className="mt-2 text-base text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
