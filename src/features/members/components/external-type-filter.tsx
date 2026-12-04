import { FilterChip } from '@/components/common/filter-chip';
import type { ExternalType } from '@/types';

import { EXTERNAL_TYPE_OPTIONS } from '../externals';
import type { ExternalTypeCount } from '../types';

type ExternalTypeFilterProps = {
  value: ExternalType | undefined;
  onChange: (value: ExternalType | undefined) => void;
  // Nombre d'externes de chaque type (`meta.type_counts`), absent tant que la
  // liste n'est pas chargée.
  counts: ExternalTypeCount[] | undefined;
};

// Pastilles « Tous · Famille · 3 · Invités · 2 · Musiciens · 1 » de la liste
// des externes (KAN-115), comme le filtre de pupitre de la liste des membres.
// Sur mobile elles défilent à l'horizontale, jusqu'au bord de l'écran.
export function ExternalTypeFilter({
  value,
  onChange,
  counts,
}: ExternalTypeFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filtrer par type"
      className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <FilterChip
        active={value === undefined}
        onClick={() => onChange(undefined)}
      >
        Tous
      </FilterChip>
      {EXTERNAL_TYPE_OPTIONS.map((option) => {
        const count = counts?.find((item) => item.type === option.value)?.count;

        return (
          <FilterChip
            key={option.value}
            active={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {count === undefined
              ? option.filterLabel
              : `${option.filterLabel} · ${count}`}
          </FilterChip>
        );
      })}
    </div>
  );
}
