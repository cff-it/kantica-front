import type { CSSProperties } from 'react';

import { SLIDE_WIDTH, type SlideRect } from './slide-geometry';
import type {
  MassSlide,
  SlideFont,
  SlideShapeObject,
  SlideTextObject,
} from './types';

// Diapositives enregistrées d'une messe (KAN-124) : fonctions pures, sans état
// React.

// Une diapositive mesure 1280 × 720 pixels (« Grand écran » de PowerPoint à
// 96 ppp : `SLIDE_WIDTH` et `SLIDE_HEIGHT`), soit 960 points de large : à
// l'écran, positions et tailles sont en part de sa largeur (unités `cqw` de son
// conteneur).
const SLIDE_WIDTH_PT = 960;

// Position ou taille en pixels de la diapositive (90 px : 7,03 % de la largeur).
export function toSlideLength(pixels: number): string {
  return `${(pixels / SLIDE_WIDTH) * 100}cqw`;
}

// Taille de police ou espacement en points (50 pt : 5,21 % de la largeur).
export function toSlideFontSize(points: number): string {
  return `${(points / SLIDE_WIDTH_PT) * 100}cqw`;
}

// Polices de la charte, chargées par l'application (Source Sans 3 en police
// variable de Fontsource).
const FONT_FAMILIES: Record<SlideFont, string> = {
  'Cormorant Garamond': "'Cormorant Garamond', Georgia, serif",
  'Source Sans 3':
    "'Source Sans 3 Variable', 'Source Sans 3', ui-sans-serif, system-ui, sans-serif",
};

export function getSlideFontFamily(font: SlideFont): string {
  return FONT_FAMILIES[font] ?? FONT_FAMILIES['Source Sans 3'];
}

// Les deux polices, dans l'ordre du choix de l'éditeur (KAN-125).
export const SLIDE_FONTS = Object.keys(FONT_FAMILIES) as SlideFont[];

// Rendu du texte d'une zone : retours à la ligne et lignes vides gardés, comme
// les paragraphes du PPTX ; un mot trop long passe à la ligne plutôt que de
// sortir de la zone. Commun au dessin et au champ de l'éditeur (KAN-125).
export const SLIDE_TEXT_CLASS =
  'whitespace-pre-wrap wrap-break-word lining-nums';

// Place et taille d'un objet dans la diapositive.
export function getSlideBoxStyle(object: SlideRect): CSSProperties {
  return {
    left: toSlideLength(object.x),
    top: toSlideLength(object.y),
    width: toSlideLength(object.width),
    height: toSlideLength(object.height),
  };
}

// Style du texte d'une zone, un seul pour toute la zone (cadrage du lot 9).
// Le champ de l'éditeur (KAN-125) le reprend : le texte modifié reste à sa
// place, à sa taille.
export function getSlideTextStyle(object: SlideTextObject): CSSProperties {
  return {
    fontFamily: getSlideFontFamily(object.font),
    fontSize: toSlideFontSize(object.size),
    fontWeight: object.bold ? 700 : 400,
    fontStyle: object.italic ? 'italic' : 'normal',
    color: object.color,
    textAlign: object.align,
    textTransform: object.uppercase ? 'uppercase' : 'none',
    letterSpacing: toSlideFontSize(object.letter_spacing),
    lineHeight: object.line_height,
  };
}

// Forme (KAN-127) : remplie de sa couleur, sans contour ; une ellipse
// occupe tout son cadre, comme la forme automatique du PPTX.
export function getSlideShapeStyle(object: SlideShapeObject): CSSProperties {
  return {
    backgroundColor: object.color,
    borderRadius: object.shape === 'ellipse' ? '50%' : undefined,
  };
}

export type SlideBadge = {
  label: string;
  className: string;
};

// Repère d'une diapositive (miniatures, liste) : ce qui attend la personne
// passe d'abord ; une diapositive générée telle quelle n'en a pas.
export function getSlideBadge(slide: MassSlide): SlideBadge | null {
  if (slide.status === 'removed') {
    return {
      label: 'Retirée de la messe',
      className: 'bg-warning text-warning-foreground',
    };
  }

  if (slide.status === 'outdated') {
    return {
      label: 'À mettre à jour',
      className: 'bg-warning text-warning-foreground',
    };
  }

  if (slide.origin === 'added') {
    return { label: 'Ajoutée', className: 'bg-accent text-link' };
  }

  if (slide.retouched) {
    return {
      label: 'Retouchée',
      className: 'bg-muted text-foreground/80 dark:bg-secondary',
    };
  }

  return null;
}

// Première ligne du premier texte (le surtitre d'une diapositive générée) : le
// nom de la diapositive pour un lecteur d'écran. Images et formes n'ont pas de
// texte (KAN-127).
export function getSlideTitle(slide: MassSlide): string {
  const text = slide.objects.find(
    (object): object is SlideTextObject =>
      object.type === 'text' && object.text.trim() !== '',
  )?.text;

  return text?.trim().split('\n')[0]?.trim() || 'Diapositive sans texte';
}

// Diapositive gardée sélectionnée après un changement de la liste : la même si
// elle y est encore, sinon celle qui a pris sa place (la dernière au-delà).
export function keepSelection(
  slides: MassSlide[],
  selected: string | null,
  previousIndex: number,
): string | null {
  if (slides.length === 0) {
    return null;
  }

  if (selected && slides.some((slide) => slide.uuid === selected)) {
    return selected;
  }

  return slides[Math.min(Math.max(previousIndex, 0), slides.length - 1)].uuid;
}
