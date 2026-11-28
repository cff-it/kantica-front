import { VoiceBadge } from '@/components/common/voice-badge';

import type { AttendanceListProps } from '../types';
import { countPresent, groupMembersByVoice } from '../utils';
import { AttendanceRow } from './attendance-row';

// Cartes par voix du web (maquette web 01-Saisie-presences) : badge de la voix
// et « présents / membres » de la voix en tête de chaque carte. Quatre colonnes
// dès `xl` ; en dessous, deux, car les noms longs ne tiennent pas à quatre
// à côté de la barre latérale.
export function AttendanceVoiceGroups({
  members,
  present,
  disabled,
  onToggle,
}: AttendanceListProps) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2 xl:grid-cols-4">
      {groupMembersByVoice(members).map((group) => (
        <section
          key={group.key}
          aria-label={group.voice?.label ?? 'Voix non renseignée'}
          className="overflow-hidden rounded-2xl border bg-card"
        >
          <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
            {group.voice ? (
              <VoiceBadge voice={group.voice.value} />
            ) : (
              <span className="text-sm font-semibold text-muted-foreground">
                Voix non renseignée
              </span>
            )}
            <span className="text-base text-muted-foreground tabular-nums">
              {countPresent(group.members, present)} / {group.members.length}
            </span>
          </div>
          <ul className="divide-y">
            {group.members.map((member) => (
              <li key={member.id}>
                <AttendanceRow
                  member={member}
                  checked={present.has(member.id)}
                  disabled={disabled}
                  showVoice={false}
                  onChange={(checked) => onToggle(member.id, checked)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
