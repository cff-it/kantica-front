import { cn } from '@/lib/utils';

import { getElementKindOption } from '../elements';
import type { MassElementKind } from '../types';

type PartIconProps = {
  kind: MassElementKind;
  // L'élément est renseigné (un chant choisi, un texte saisi) : pastille bleue
  // pleine ; sinon, contour en pointillés.
  filled: boolean;
};

// Pictogramme du type d'un élément de la messe (KAN-105, KAN-107), à la place
// de son numéro : une note pour un chant, un livre pour une lecture, des mains
// pour une prière, un porte-voix pour une annonce, un rouleau pour une
// antienne. Décoratif : le libellé de l'élément est écrit à côté.
export function PartIcon({ kind, filled }: PartIconProps) {
  const Icon = getElementKindOption(kind).icon;

  return (
    <span
      aria-hidden
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full',
        filled
          ? 'bg-primary text-primary-foreground'
          : 'border-2 border-dashed border-input text-muted-foreground',
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}
