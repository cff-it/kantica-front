import { cn } from '@/lib/utils';

import type { EventType } from '../types';
import { EventTypeDot } from './event-type-dot';

type EventTypeLabelProps = {
  type: Pick<EventType, 'name' | 'color'>;
  className?: string;
};

// Type d'un événement écrit en toutes lettres, précédé de son carré de
// couleur (« ■ Répétition ») : listes et fiche des événements, historique de
// présence (KAN-22, KAN-122).
export function EventTypeLabel({ type, className }: EventTypeLabelProps) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2', className)}>
      <EventTypeDot type={type} />
      <span className="min-w-0 wrap-anywhere">{type.name}</span>
    </span>
  );
}
