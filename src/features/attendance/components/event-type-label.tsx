import { cn } from '@/lib/utils';

import { findEventType } from '../event-types';
import type { EventType } from '../types';
import { EventTypeDot } from './event-type-dot';

type EventTypeLabelProps = {
  type: EventType;
  className?: string;
};

// Type d'un événement écrit en toutes lettres, précédé de son carré de
// couleur (« ■ Répétition ») : historique de présence (KAN-122).
export function EventTypeLabel({ type, className }: EventTypeLabelProps) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <EventTypeDot type={type} />
      {findEventType(type).label}
    </span>
  );
}
