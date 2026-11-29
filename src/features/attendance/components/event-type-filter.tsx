import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { FILTER_EVENT_TYPES } from '../event-types';
import type { EventType } from '../types';

type FilterChipProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
};

// Pastille de filtre : la pastille choisie est sombre (maquettes 05 et 04).
function FilterChip({ active, onClick, children }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-11 shrink-0 items-center rounded-full border px-5',
        'text-base font-semibold transition-colors outline-none',
        'focus-visible:ring-3 focus-visible:ring-ring/50',
        active
          ? 'border-foreground bg-foreground text-background'
          : 'bg-background hover:bg-muted',
      )}
    >
      {children}
    </button>
  );
}

type EventTypeFilterProps = {
  value: EventType | undefined;
  onChange: (value: EventType | undefined) => void;
};

// Pastilles « Tous · Répétitions · Messes · Concerts » de l'écran « Présences ».
// Sur mobile elles défilent à l'horizontale, jusqu'au bord de l'écran. Les
// événements de type « Autre » ne se voient que sous « Tous » (maquette).
export function EventTypeFilter({ value, onChange }: EventTypeFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filtrer par type d'événement"
      className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <FilterChip active={value === undefined} onClick={() => onChange(undefined)}>
        Tous
      </FilterChip>
      {FILTER_EVENT_TYPES.map((type) => (
        <FilterChip
          key={type.value}
          active={value === type.value}
          onClick={() => onChange(type.value)}
        >
          {type.plural}
        </FilterChip>
      ))}
    </div>
  );
}
