import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { SongCategory } from '../types';
import { CategoryDot } from './category-dot';

type FilterChipProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
};

// Même pastille que le filtre de voix des membres : 44 px de haut, bleue quand
// elle est choisie.
function FilterChip({ active, onClick, children }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-5',
        'text-base font-semibold transition-colors outline-none',
        'focus-visible:ring-3 focus-visible:ring-ring/50',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'bg-background hover:bg-muted',
      )}
    >
      {children}
    </button>
  );
}

type CategoryFilterProps = {
  categories: SongCategory[];
  // Identifiant de la catégorie choisie ; `undefined` pour « Tous ».
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  className?: string;
};

// Pastilles « Tous, Avent, Noël, Pâques… » du répertoire (KAN-23, maquettes
// 01-Repertoire), sur les catégories depuis KAN-95, rangées par famille : une
// seule à la fois, « Tous » pour les retirer. Sous `lg`, elles défilent à
// l'horizontale jusqu'au bord de l'écran et portent la couleur de la
// catégorie ; dès `lg`, le texte seul, comme sur la maquette web. À remplacer
// par la fenêtre de filtres (KAN-102).
export function CategoryFilter({
  categories,
  value,
  onChange,
  className,
}: CategoryFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filtrer par catégorie"
      className={cn(
        '-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      <FilterChip active={value === undefined} onClick={() => onChange(undefined)}>
        Tous
      </FilterChip>
      {categories.map((category) => (
        <FilterChip
          key={category.id}
          active={value === category.id}
          onClick={() => onChange(category.id)}
        >
          <CategoryDot color={category.color} className="lg:hidden" />
          {category.name}
        </FilterChip>
      ))}
    </div>
  );
}
