import { VoiceDot } from '@/components/common/voice-badge';
import { findVoice } from '@/lib/voices';

import type { AttendanceMember } from '../types';
import { AttendanceCheckRow } from './attendance-check-row';

type AttendanceRowProps = {
  member: AttendanceMember;
  checked: boolean;
  disabled: boolean;
  // Pastille du pupitre à droite : liste mobile et tableau des inscrits. Dans
  // les cartes par pupitre du web, l'en-tête de la carte la remplace.
  showVoice: boolean;
  onChange: (checked: boolean) => void;
};

// Un membre de la saisie : prénom en gras, nom, surnom entre parenthèses.
export function AttendanceRow({
  member,
  checked,
  disabled,
  showVoice,
  onChange,
}: AttendanceRowProps) {
  const voice = findVoice(member.voice_group);

  return (
    <AttendanceCheckRow
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      trailing={
        showVoice ? (
          <VoiceDot voice={member.voice_group} className="size-8" />
        ) : null
      }
    >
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
    </AttendanceCheckRow>
  );
}
