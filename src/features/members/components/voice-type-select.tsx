import { useEffect, useId, type Ref } from 'react';

import { FieldLabel } from '@/components/common/field-label';
import { Button } from '@/components/ui/button';
import type { Voice } from '@/types';

import { useVoiceTypes } from '../hooks/use-voice-types';

type VoiceTypeSelectProps = {
  name: string;
  // Pupitre choisi : la liste propose ses types ; sans pupitre, elle attend.
  voiceGroup: Voice | undefined;
  // Nom du type choisi ; `null` : aucun.
  value: string | null;
  onChange: (value: string | null) => void;
  onBlur?: () => void;
  ref?: Ref<HTMLSelectElement>;
  error?: string;
  disabled?: boolean;
  // Pupitre et type enregistrés sur la fiche : si l'admin a retiré ce type
  // entre-temps, le champ le dit au lieu de le perdre en silence.
  savedVoiceGroup?: string | null;
  savedValue?: string | null;
};

// Choix du type de voix dans le pupitre (KAN-116), facultatif : une liste
// native, « Non précisé » puis les types du pupitre dans l'ordre de la liste
// (types de départ, puis ajouts de l'admin, écran « Types de voix »). Un type
// que la liste rechargée ne contient plus (retiré par l'admin pendant la
// saisie) est retiré du choix, comme une messe chantée supprimée (KAN-99) :
// sinon l'enregistrement serait refusé. Changer de pupitre remet le choix à
// zéro : c'est au parent de le faire, il sait quand le pupitre change.
export function VoiceTypeSelect({
  name,
  voiceGroup,
  value,
  onChange,
  onBlur,
  ref,
  error,
  disabled = false,
  savedVoiceGroup,
  savedValue,
}: VoiceTypeSelectProps) {
  const id = useId();
  const noticeId = `${id}-notice`;
  const errorId = `${id}-error`;
  const voiceTypes = useVoiceTypes();
  const types = voiceTypes.data?.find(
    (group) => group.voice_group === voiceGroup,
  )?.types;
  const missing =
    value !== null &&
    types !== undefined &&
    !types.some((type) => type.name === value);
  // Le type enregistré n'existe plus dans le pupitre enregistré (calculé
  // pendant le rendu, sans état).
  const removedNotice =
    savedValue != null &&
    savedVoiceGroup === voiceGroup &&
    value === null &&
    types !== undefined &&
    !types.some((type) => type.name === savedValue);
  const describedBy =
    [removedNotice ? noticeId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  useEffect(() => {
    if (missing) {
      onChange(null);
    }
  }, [missing, onChange]);

  return (
    <div className="space-y-2">
      <FieldLabel htmlFor={id} optional>
        Type de voix
      </FieldLabel>
      {voiceTypes.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-destructive">
            Impossible de charger les types de voix.
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl px-4 text-base font-semibold"
            onClick={() => void voiceTypes.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : (
        <select
          id={id}
          ref={ref}
          name={name}
          value={missing ? '' : (value ?? '')}
          disabled={disabled || voiceGroup === undefined || types === undefined}
          onChange={(event) => {
            onChange(event.target.value === '' ? null : event.target.value);
          }}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-12 w-full cursor-pointer rounded-xl border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive dark:bg-input/30 dark:scheme-dark"
        >
          <option value="">
            {voiceGroup === undefined
              ? "Choisissez d'abord le pupitre"
              : voiceTypes.isPending
                ? 'Chargement…'
                : 'Non précisé'}
          </option>
          {(types ?? []).map((type) => (
            <option key={type.id} value={type.name}>
              {type.name}
            </option>
          ))}
        </select>
      )}
      {removedNotice ? (
        <p id={noticeId} role="status" className="text-sm text-muted-foreground">
          {`Le type de voix « ${savedValue} » vient d'être retiré de la liste : choisissez-en un autre ou laissez « Non précisé ».`}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
