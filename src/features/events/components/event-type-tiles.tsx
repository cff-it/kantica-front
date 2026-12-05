import { useId, type Ref } from 'react';

import { cn } from '@/lib/utils';

import type { EventType } from '../types';
import { EventTypeDot } from './event-type-dot';

type EventTypeTilesProps = {
  name: string;
  // Types proposés : non masqués, plus celui que l'événement porte déjà.
  types: EventType[];
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  // Premier bouton radio : il reçoit le focus sur une erreur du back.
  inputRef?: Ref<HTMLInputElement>;
  disabled?: boolean;
  error?: string;
};

// Choix du type d'un événement en tuiles (KAN-12, KAN-117) : 2 colonnes sous
// `md`, 3 dès `md` (la fenêtre s'y élargit). Boutons radio natifs masqués
// visuellement : clavier et lecteurs d'écran fonctionnent sans code en plus
// (même principe que `VoicePicker`). La couleur de chaque type vient des
// « Réglages des événements ».
export function EventTypeTiles({
  name,
  types,
  value,
  onChange,
  onBlur,
  inputRef,
  disabled = false,
  error,
}: EventTypeTilesProps) {
  const errorId = useId();

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={error ? errorId : undefined}
      className="min-w-0 space-y-2"
    >
      <legend className="mb-2 text-base font-semibold">
        Type<span aria-hidden className="text-destructive">{' *'}</span>
      </legend>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {types.map((type, index) => (
          <label
            key={type.id}
            className={cn(
              'flex min-h-12 items-center gap-3 rounded-xl border',
              'bg-background px-3 py-2 transition-colors',
              'has-enabled:cursor-pointer has-enabled:hover:bg-muted',
              'has-disabled:cursor-not-allowed',
              'has-disabled:not-has-checked:opacity-50',
              'has-checked:border-primary has-checked:bg-secondary',
              'has-checked:ring-1 has-checked:ring-primary',
              'has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
            )}
          >
            <input
              ref={index === 0 ? inputRef : undefined}
              type="radio"
              name={name}
              value={type.id}
              checked={value === type.id}
              onChange={() => onChange(type.id)}
              onBlur={onBlur}
              className="sr-only"
            />
            <EventTypeDot type={type} />
            <span className="min-w-0 font-semibold wrap-anywhere">
              {type.name}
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
