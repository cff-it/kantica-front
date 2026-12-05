import { useId, useRef } from 'react';

import { VoiceDot } from '@/components/common/voice-badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { VOICES } from '@/lib/voices';
import type { Voice } from '@/types';

type VoicePickerProps = {
  name: string;
  value: Voice | undefined;
  onChange?: (value: Voice) => void;
  onBlur?: () => void;
  error?: string;
  // Lecture seule : le pupitre choisi reste visible, les autres tuiles sont
  // estompées et plus rien ne se sélectionne.
  disabled?: boolean;
  // Texte d'aide sous les tuiles (ex. : pourquoi le pupitre est réservé).
  hint?: string;
  // `form` (défaut) : formulaires de fiche, légende « Pupitre » visible, 2
  // colonnes puis 4 dès `lg`. `sheet` : feuille « Attribuer le pupitre »
  // (maquettes Attribution-voix), légende masquée (le titre de la feuille la
  // remplace), liste d'une colonne avec pastille radio sous `md`, grille 2 x 2
  // dès `md` (même bascule que `SheetDialogContent`).
  layout?: 'form' | 'sheet';
  // Champ obligatoire : astérisque rouge après la légende (layout `form`).
  required?: boolean;
  // Champ facultatif : « (facultatif) » après la légende (layout `form`).
  optional?: boolean;
  // Champ facultatif : « Retirer le pupitre » sous les tuiles quand un pupitre
  // est choisi (des boutons radio ne se décochent pas). Le focus passe ensuite
  // à la première tuile.
  onClear?: () => void;
  // Toujours 2 colonnes (layout `form`) : pour une carte étroite, où quatre
  // tuiles côte à côte débordent (formulaire de fiche en deux colonnes).
  compact?: boolean;
};

// Pastille radio de la feuille mobile : décorative, le bouton radio natif (masqué)
// porte l'état. Elle se remplit quand la tuile (`group/tile`) est cochée.
function RadioMark() {
  return (
    <span
      aria-hidden
      className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-input group-has-[:checked]/tile:border-primary group-has-[:checked]/tile:bg-primary md:hidden"
    >
      <span className="size-2.5 rounded-full bg-primary-foreground opacity-0 group-has-[:checked]/tile:opacity-100" />
    </span>
  );
}

// Choix du pupitre en 4 tuiles (S, A, T, B ; « pupitre » et non plus « voix »
// depuis KAN-116). Boutons radio natifs masqués
// visuellement : clavier et lecteurs d'écran fonctionnent sans code en plus.
// `disabled` passe par le `fieldset`, qui désactive tous les boutons d'un coup.
export function VoicePicker({
  name,
  value,
  onChange,
  onBlur,
  error,
  disabled = false,
  hint,
  layout = 'form',
  required = false,
  optional = false,
  onClear,
  compact = false,
}: VoicePickerProps) {
  const hintId = useId();
  const errorId = useId();
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  const isSheet = layout === 'sheet';
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') ||
    undefined;

  return (
    <fieldset
      ref={fieldsetRef}
      disabled={disabled}
      aria-describedby={describedBy}
      className="min-w-0 space-y-2"
    >
      <legend className={isSheet ? 'sr-only' : 'mb-2 text-base font-semibold'}>
        Pupitre
        {required && !isSheet ? (
          <span aria-hidden className="text-destructive">
            {' *'}
          </span>
        ) : null}
        {optional && !isSheet ? (
          <span className="font-normal text-muted-foreground">
            {' (facultatif)'}
          </span>
        ) : null}
      </legend>
      <div
        className={cn(
          'grid gap-3',
          isSheet
            ? 'grid-cols-1 md:grid-cols-2'
            : compact
              ? 'grid-cols-2'
              : 'grid-cols-2 lg:grid-cols-4 lg:gap-2',
        )}
      >
        {VOICES.map((voice) => (
          <label
            key={voice.value}
            className={cn(
              'group/tile flex min-h-14 items-center gap-3 rounded-xl',
              'border bg-background px-3 transition-colors',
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
              value={voice.value}
              checked={value === voice.value}
              onChange={() => onChange?.(voice.value)}
              onBlur={onBlur}
              className="sr-only"
            />
            <VoiceDot voice={voice.value} />
            <span className="font-semibold">{voice.label}</span>
            {isSheet ? <RadioMark /> : null}
          </label>
        ))}
      </div>
      {onClear && value !== undefined && !disabled ? (
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            onClear();
            fieldsetRef.current
              ?.querySelector<HTMLInputElement>('input[type="radio"]')
              ?.focus();
          }}
          className="-ml-3 h-11 rounded-lg px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
        >
          Retirer le pupitre
        </Button>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
