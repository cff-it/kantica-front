import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { LiturgicalTheme } from '../types';
import { ThemeDot } from './theme-dot';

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

type ThemeFilterProps = {
  themes: LiturgicalTheme[];
  // Identifiant du thème choisi ; `undefined` pour « Tous ».
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  className?: string;
};

// Pastilles « Tous, Avent, Noël, Pâques… » du répertoire (KAN-23, maquettes
// 01-Repertoire) : un seul thème à la fois, « Tous » pour les retirer. Sous
// `lg`, elles défilent à l'horizontale jusqu'au bord de l'écran et portent la
// couleur du thème ; dès `lg`, le texte seul, comme sur la maquette web.
export function ThemeFilter({
  themes,
  value,
  onChange,
  className,
}: ThemeFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filtrer par thème liturgique"
      className={cn(
        '-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      <FilterChip active={value === undefined} onClick={() => onChange(undefined)}>
        Tous
      </FilterChip>
      {themes.map((theme) => (
        <FilterChip
          key={theme.id}
          active={value === theme.id}
          onClick={() => onChange(theme.id)}
        >
          <ThemeDot color={theme.color} className="lg:hidden" />
          {theme.name}
        </FilterChip>
      ))}
    </div>
  );
}
