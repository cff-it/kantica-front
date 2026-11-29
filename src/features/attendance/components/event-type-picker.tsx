import { useId } from 'react';

import { cn } from '@/lib/utils';

import { EVENT_TYPES } from '../event-types';
import type { EventType } from '../types';
import { EventTypeDot } from './event-type-dot';

type EventTypePickerProps = {
  name: string;
  value: EventType;
  onChange: (value: EventType) => void;
  onBlur?: () => void;
  disabled?: boolean;
  error?: string;
};

// Choix du type de l'événement en 4 tuiles (maquettes 06 et 05) : 2 x 2 sur
// mobile, sur une ligne dès `md`. Boutons radio natifs masqués visuellement :
// clavier et lecteurs d'écran fonctionnent sans code en plus (même principe que
// `VoicePicker`). `disabled` passe par le `fieldset`.
export function EventTypePicker({
  name,
  value,
  onChange,
  onBlur,
  disabled = false,
  error,
}: EventTypePickerProps) {
  const errorId = useId();

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={error ? errorId : undefined}
      className="min-w-0 space-y-2"
    >
      <legend className="mb-2 text-base font-semibold">Type</legend>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-2">
        {EVENT_TYPES.map((type) => (
          <label
            key={type.value}
            className={cn(
              'flex min-h-12 items-center gap-3 rounded-xl border',
              'bg-background px-3 transition-colors',
              'has-enabled:cursor-pointer has-enabled:hover:bg-muted',
              'has-disabled:cursor-not-allowed',
              'has-disabled:not-has-checked:opacity-50',
              'has-checked:border-primary has-checked:bg-secondary',
              'has-checked:ring-1 has-checked:ring-primary',
              'has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
            )}
          >
            <input
              type="radio"
              name={name}
              value={type.value}
              checked={value === type.value}
              onChange={() => onChange(type.value)}
              onBlur={onBlur}
              className="sr-only"
            />
            <EventTypeDot type={type.value} />
            <span className="font-semibold">{type.label}</span>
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
