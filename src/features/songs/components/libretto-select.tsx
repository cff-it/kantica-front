import { useId } from 'react';

import { cn } from '@/lib/utils';

import type { Libretto } from '../types';

type LibrettoSelectProps = {
  libretti: Libretto[];
  // Livret choisi ; `undefined` : tous les livrets.
  value?: number;
  onChange: (librettoId: number | undefined) => void;
  className?: string;
};

// Choix d'un livret au-dessus du répertoire (KAN-96) : ses chants seulement,
// triés par page, et chaque ligne montre la page dans ce livret. Liste native
// (`dark:scheme-dark` pour le thème sombre), en attendant la fenêtre de
// filtres de KAN-102.
export function LibrettoSelect({
  libretti,
  value,
  onChange,
  className,
}: LibrettoSelectProps) {
  const id = useId();

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <label htmlFor={id} className="shrink-0 text-base text-muted-foreground">
        Livret
      </label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(event) =>
          onChange(
            event.target.value === '' ? undefined : Number(event.target.value),
          )
        }
        className="h-11 min-w-0 flex-1 cursor-pointer rounded-xl border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-card dark:scheme-dark"
      >
        <option value="">Tous les livrets</option>
        {libretti.map((libretto) => (
          <option key={libretto.id} value={libretto.id}>
            {libretto.name}
          </option>
        ))}
      </select>
    </div>
  );
}
