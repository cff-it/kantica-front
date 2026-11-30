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
  error?: string;
  className?: string;
};

// Choix du cycle (maquettes 02-Creation-messe) : trois tuiles « Année A, B,
// C », la lettre en Cormorant Garamond. Boutons radio natifs masqués
// visuellement, comme `EventTypePicker` : clavier et lecteurs d'écran
// fonctionnent sans code en plus. `disabled` passe par le `fieldset`.
export function CyclePicker({
  name,
  value,
  onChange,
  onBlur,
  disabled = false,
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
              'flex h-21 flex-col items-center justify-center gap-1.5 rounded-2xl border border-input',
              'bg-background transition-colors lg:h-18 lg:gap-1',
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
            <span className="text-[13px] leading-none font-semibold">Année</span>{' '}
            <span className="font-heading text-[34px] leading-none font-semibold lg:text-3xl">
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
