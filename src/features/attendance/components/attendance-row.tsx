import { Check } from 'lucide-react';

import { VoiceDot } from '@/components/common/voice-badge';
import { cn } from '@/lib/utils';
import { findVoice } from '@/lib/voices';

import type { AttendanceMember } from '../types';

type AttendanceRowProps = {
  member: AttendanceMember;
  checked: boolean;
  disabled: boolean;
  // Pastille de voix à droite : liste mobile. Sur le web, l'en-tête de la carte
  // de la voix la remplace.
  showVoice: boolean;
  onChange: (checked: boolean) => void;
};

// Une ligne de la saisie : toute la ligne est l'étiquette de la case, pour une
// zone tactile de 64 px (56 px dès `lg`, comme la maquette web). La case native
// reste dans le DOM (clavier, lecteurs d'écran) ; la case dessinée la remplace
// à l'écran. Ligne cochée : fond bleu très clair (`secondary`).
export function AttendanceRow({
  member,
  checked,
  disabled,
  showVoice,
  onChange,
}: AttendanceRowProps) {
  const voice = findVoice(member.voice_group);

  return (
    <label
      className={cn(
        'flex min-h-16 cursor-pointer items-center gap-4 px-4 py-3 lg:min-h-14',
        'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
        'has-[:focus-visible]:ring-inset',
        checked && 'bg-secondary',
        disabled && 'cursor-default',
      )}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        aria-hidden
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-lg',
          'border-2 lg:size-7',
          checked
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-muted-foreground/40',
        )}
      >
        {checked ? <Check className="size-5" strokeWidth={3} /> : null}
      </span>
      <span className="min-w-0 flex-1 text-lg wrap-anywhere lg:text-base">
        {member.first_name || member.last_name ? (
          <>
            <span className="font-semibold">{member.first_name}</span>{' '}
            {member.last_name}
          </>
        ) : (
          // Compte sans prénom ni nom : sans libellé, la ligne n'aurait pas de
          // nom accessible et on ne saurait pas qui cocher.
          <span className="text-muted-foreground">Nom non renseigné</span>
        )}
        {member.nick_name ? (
          <span className="text-muted-foreground"> ({member.nick_name})</span>
        ) : null}
        {showVoice && voice ? (
          <span className="sr-only">, {voice.label}</span>
        ) : null}
      </span>
      {showVoice ? (
        <VoiceDot voice={member.voice_group} className="size-8" />
      ) : null}
    </label>
  );
}
