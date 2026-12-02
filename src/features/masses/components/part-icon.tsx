import { Music } from 'lucide-react';

import { cn } from '@/lib/utils';

type PartIconProps = {
  // L'élément est renseigné (un chant est choisi) : pastille bleue pleine ;
  // sinon, contour en pointillés.
  filled: boolean;
};

// Pictogramme du type d'un élément de la messe (KAN-105), à la place de son
// numéro : un programme liturgique ne numérote pas ses éléments. Une note pour
// un chant, le seul type avant la structure des messes (KAN-107). Décoratif : le
// nom de l'élément est écrit à côté.
export function PartIcon({ filled }: PartIconProps) {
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
      <Music className="size-4" />
    </span>
  );
}
