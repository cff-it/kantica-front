import { cn } from '@/lib/utils';

import type { EventType } from '../types';

type EventTypeDotProps = {
  type: Pick<EventType, 'color'>;
  className?: string;
};

// Carré de couleur d'un type d'événement. La couleur est une donnée choisie
// par la chorale (« Réglages des événements », KAN-117), posée en style en
// ligne comme celle d'une catégorie de chants (`CategoryDot`) : aucun token
// possible. Le liseré garde le carré visible sur un fond de même couleur.
// Décoratif : le type est écrit à côté, ou en `sr-only`.
export function EventTypeDot({ type, className }: EventTypeDotProps) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: type.color }}
      className={cn(
        'size-3.5 shrink-0 rounded-[4px] ring-1 ring-foreground/15',
        className,
      )}
    />
  );
}
