// Graisses et styles des diapositives, que l'interface ne charge pas (elle n'a
// que Cormorant Garamond 600 et Source Sans 3 droit) : chargés avec leur
// dessin. Cormorant Garamond normal (les paroles), italique, gras et gras
// italique ; Source Sans 3 italique (KAN-128 : une zone en italique ou en gras
// a les vraies lettres de la police, comme dans le PPTX, et non des lettres
// penchées ou épaissies par le navigateur). Chaque fichier n'est téléchargé
// que si une diapositive affichée s'en sert.
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/700-italic.css';
import '@fontsource-variable/source-sans-3/wght-italic.css';

import { memo, type ComponentProps } from 'react';

import logo from '@/assets/brand/logo-cff.png';
import { cn } from '@/lib/utils';

import {
  getSlideBoxStyle,
  getSlideTextStyle,
  SLIDE_TEXT_CLASS,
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
// (`cqw` du conteneur), le PPTX suivant les mêmes mesures (KAN-128). Refait
// seulement si la diapositive change (KAN-125 : les miniatures suivent la
// frappe, une seule est à redessiner).
export const SlideView = memo(function SlideView({
  slide,
  className,
}: SlideViewProps) {
  return (
    <SlideFrame className={className}>
      {slide.objects.map((object) => (
        <SlideText key={object.id} object={object} />
      ))}
    </SlideFrame>
  );
});

// Cadre d'une diapositive : fond, logo et échelle (`@container`), commun au
// dessin et à l'éditeur (KAN-125). Le logo laisse passer clics et touchers à
// la diapositive.
export function SlideFrame({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      {...props}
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
        draggable={false}
        className="pointer-events-none absolute top-[2.27cqw] right-[2.97cqw] h-auto w-[8.125cqw]"
      />
      {children}
    </div>
  );
}

// Zone de texte : un seul style pour toute la zone.
function SlideText({ object }: { object: SlideTextObject }) {
  return (
    <div
      className={cn('absolute', SLIDE_TEXT_CLASS)}
      style={{ ...getSlideBoxStyle(object), ...getSlideTextStyle(object) }}
    >
      {object.text}
    </div>
  );
}
