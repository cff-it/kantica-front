import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type FilterChipProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
};

// Pastille d'un filtre à choix unique (« Tous · Soprano · 3… » de la liste des
// membres, types des externes) : bouton `aria-pressed`, pleine quand elle est
// choisie, de 44 px de haut.
export function FilterChip({ active, onClick, children }: FilterChipProps) {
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
          ? 'border-primary bg-primary text-primary-foreground'
          : 'bg-background hover:bg-muted',
      )}
    >
      {children}
    </button>
  );
}
