import { useId } from 'react';

import { cn } from '@/lib/utils';

import type { LiturgicalCycle } from '../types';
import { LITURGICAL_CYCLES } from '../utils';

type CyclePickerProps = {
  name: string;
  value: LiturgicalCycle;
  onChange: (value: LiturgicalCycle) => void;
  onBlur?: () => void;
  disabled?: boolean;
  // Sous `lg`, boutons d'une ligne « Année A » (maquette mobile de la
  // duplication, KAN-24) au lieu des tuiles à grande lettre.
  compact?: boolean;
  error?: string;
  className?: string;
};

// Choix du cycle (maquettes 02-Creation-messe) : trois tuiles « Année A, B,
// C », la lettre en Cormorant Garamond (dès `lg` seulement avec `compact`, qui
// donne sous `lg` des boutons d'une ligne, maquette mobile 05-Duplication-
// messe). Boutons radio natifs masqués
// visuellement, comme `EventTypePicker` : clavier et lecteurs d'écran
// fonctionnent sans code en plus. `disabled` passe par le `fieldset`.
export function CyclePicker({
  name,
  value,
  onChange,
  onBlur,
  disabled = false,
  compact = false,
  error,
  className,
}: CyclePickerProps) {
  const errorId = useId();

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={error ? errorId : undefined}
      className={cn('min-w-0 space-y-2', className)}
    >
      <legend className="mb-2 text-base font-semibold">Cycle liturgique</legend>
      <div className="grid grid-cols-3 gap-2.5">
        {LITURGICAL_CYCLES.map((cycle) => (
          <label
            key={cycle}
            className={cn(
              'flex items-center justify-center rounded-2xl border border-input',
              compact
                ? 'h-12 flex-row gap-1 lg:h-18 lg:flex-col lg:gap-1'
                : 'h-21 flex-col gap-1.5 lg:h-18 lg:gap-1',
              'bg-background transition-colors',
              'has-enabled:cursor-pointer has-enabled:hover:bg-muted',
              'has-disabled:cursor-not-allowed',
              'has-disabled:not-has-checked:opacity-50',
              'has-checked:border-primary has-checked:bg-secondary has-checked:text-link',
              'has-checked:ring-1 has-checked:ring-primary',
              'has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
            )}
          >
            <input
              type="radio"
              name={name}
              value={cycle}
              checked={value === cycle}
              onChange={() => onChange(cycle)}
              onBlur={onBlur}
              className="sr-only"
            />
            <span
              className={cn(
                'leading-none',
                compact
                  ? 'text-base font-bold lg:text-[13px] lg:font-semibold'
                  : 'text-[13px] font-semibold',
              )}
            >
              Année
            </span>{' '}
            <span
              className={cn(
                'leading-none',
                compact
                  ? 'text-base font-bold lg:font-heading lg:text-3xl lg:font-semibold'
                  : 'font-heading text-[34px] font-semibold lg:text-3xl',
              )}
            >
              {cycle}
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
