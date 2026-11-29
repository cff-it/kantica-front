import { cn } from '@/lib/utils';

import { findEventType } from '../event-types';
import type { EventType } from '../types';

type EventTypeDotProps = {
  type: EventType;
  className?: string;
};

// Carré de couleur du type (maquettes : Répétition bleu, Messe vert, Concert
// jaune, Autre gris). Décoratif : le type est écrit à côté, ou en `sr-only`.
export function EventTypeDot({ type, className }: EventTypeDotProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'size-3.5 shrink-0 rounded-[4px]',
        findEventType(type).dotClass,
        className,
      )}
    />
  );
}
