import { FilterChip } from '@/components/common/filter-chip';

import type { EventType } from '../types';
import { getSelectableTypes } from '../utils';
import { EventTypeDot } from './event-type-dot';

type EventTypeFilterProps = {
  // Types de la chorale (`GET /api/event-types`), dans leur ordre.
  types: EventType[];
  // Identifiant du type choisi ; sans lui, tous les types.
  value: number | undefined;
  onChange: (value: number | undefined) => void;
};

// Pastilles « Tous · ■ Répétition · ■ Messe… » de la liste des événements
// (KAN-118). Un type masqué n'y est pas, sauf s'il est déjà choisi (adresse
// gardée d'avant le masquage). Sous `lg`, elles défilent à l'horizontale,
// jusqu'au bord de l'écran ; dès `lg`, elles passent à la ligne.
export function EventTypeFilter({ types, value, onChange }: EventTypeFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filtrer par type d'événement"
      className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <FilterChip active={value === undefined} onClick={() => onChange(undefined)}>
        Tous
      </FilterChip>
      {getSelectableTypes(types, value).map((type) => (
        <FilterChip
          key={type.id}
          active={value === type.id}
          onClick={() => onChange(type.id)}
        >
          <EventTypeDot type={type} className="mr-2" />
          {type.name}
        </FilterChip>
      ))}
    </div>
  );
}
