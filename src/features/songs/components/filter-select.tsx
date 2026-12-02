import { useId } from 'react';

import { cn } from '@/lib/utils';

type FilterSelectProps = {
  // Libellé visible (« Livret », « Messe chantée »).
  label: string;
  // Premier choix, sans filtre (« Tous les livrets »).
  allLabel: string;
  options: { id: number; name: string }[];
  // Choix courant ; `undefined` : aucun filtre.
  value?: number;
  onChange: (id: number | undefined) => void;
  className?: string;
};

// Liste native de choix au-dessus du répertoire : un livret (KAN-96, ses
// chants triés par page) ou une messe chantée (KAN-99, ses chants), en
// attendant la fenêtre de filtres de KAN-102. `dark:scheme-dark` pour le thème
// sombre.
export function FilterSelect({
  label,
  allLabel,
  options,
  value,
  onChange,
  className,
}: FilterSelectProps) {
  const id = useId();

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <label htmlFor={id} className="shrink-0 text-base text-muted-foreground">
        {label}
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
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}
