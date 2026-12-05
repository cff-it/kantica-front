// Graisse normale de Cormorant Garamond, celle des paroles des diapositives
// (l'interface ne charge que la 600) : chargée avec le dessin des diapositives.
import '@fontsource/cormorant-garamond/400.css';

import logo from '@/assets/brand/logo-cff.png';
import { cn } from '@/lib/utils';

import {
  getSlideFontFamily,
  toSlideFontSize,
  toSlideLength,
} from '../slides';
import type { MassSlide, SlideTextObject } from '../types';

type SlideViewProps = {
  slide: MassSlide;
  className?: string;
};

// Dessin d'une diapositive enregistrée (KAN-124), à l'échelle de sa largeur :
// le fond bleu nuit et le logo du masque du PPTX, communs à toutes, puis ses
// objets dans l'ordre d'empilement (le premier dessous). HTML et CSS, comme
// l'aperçu de KAN-5 : positions, tailles et polices en part de la largeur
// (`cqw` du conteneur), le PPTX suivant les mêmes mesures (KAN-128).
export function SlideView({ slide, className }: SlideViewProps) {
  return (
    <div
      className={cn(
        '@container relative aspect-video overflow-hidden bg-slide text-slide-foreground',
        className,
      )}
    >
      <img
        src={logo}
        alt=""
        width={543}
        height={487}
        className="absolute top-[2.27cqw] right-[2.97cqw] h-auto w-[8.125cqw]"
      />
      {slide.objects.map((object) => (
        <SlideText key={object.id} object={object} />
      ))}
    </div>
  );
}

// Zone de texte : un seul style pour toute la zone. Les retours à la ligne et
// les lignes vides sont gardés, comme les paragraphes du PPTX ; un mot trop long
// passe à la ligne plutôt que de sortir de la zone.
function SlideText({ object }: { object: SlideTextObject }) {
  return (
    <div
      className="absolute whitespace-pre-wrap wrap-break-word lining-nums"
      style={{
        left: toSlideLength(object.x),
        top: toSlideLength(object.y),
        width: toSlideLength(object.width),
        height: toSlideLength(object.height),
        fontFamily: getSlideFontFamily(object.font),
        fontSize: toSlideFontSize(object.size),
        fontWeight: object.bold ? 700 : 400,
        fontStyle: object.italic ? 'italic' : 'normal',
        color: object.color,
        textAlign: object.align,
        textTransform: object.uppercase ? 'uppercase' : 'none',
        letterSpacing: toSlideFontSize(object.letter_spacing),
        lineHeight: object.line_height,
      }}
    >
      {object.text}
    </div>
  );
}
