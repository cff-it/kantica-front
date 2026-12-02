import {
  BookOpen,
  CircleDot,
  HandHeart,
  Megaphone,
  Music,
  ScrollText,
  type LucideIcon,
} from 'lucide-react';

import type { MassElementKind } from './types';

// Éléments de la messe (KAN-107) : types, libellés et pictogrammes. Fonctions
// pures, sans état React.

type ElementKindOption = {
  value: MassElementKind;
  label: string;
  // Pictogramme du type (KAN-105 : à la place du numéro de l'élément).
  icon: LucideIcon;
};

export const MASS_ELEMENT_KIND_OPTIONS: readonly ElementKindOption[] = [
  { value: 'chant', label: 'Chant', icon: Music },
  { value: 'lecture', label: 'Lecture', icon: BookOpen },
  { value: 'priere', label: 'Prière', icon: HandHeart },
  { value: 'annonce', label: 'Annonce', icon: Megaphone },
  { value: 'antienne', label: 'Antienne', icon: ScrollText },
  { value: 'autre', label: 'Autre', icon: CircleDot },
];

// Un type inconnu de l'interface (ajouté côté back plus tard) se lit comme
// « Autre ».
export function getElementKindOption(kind: MassElementKind): ElementKindOption {
  return (
    MASS_ELEMENT_KIND_OPTIONS.find((option) => option.value === kind) ??
    MASS_ELEMENT_KIND_OPTIONS[MASS_ELEMENT_KIND_OPTIONS.length - 1]
  );
}

// Un chant accepte toujours un chant du répertoire ; un autre élément, toujours
// un texte (comme `MassElementKind` du back).
export function isSongKind(kind: MassElementKind): boolean {
  return kind === 'chant';
}

// Une annonce, une prière ou une antienne peut avoir ses diapositives, au choix
// (« Projeter », KAN-112), comme `MassElementKind::isProjectable` du back.
export function isProjectableKind(kind: MassElementKind): boolean {
  return kind === 'annonce' || kind === 'priere' || kind === 'antienne';
}
