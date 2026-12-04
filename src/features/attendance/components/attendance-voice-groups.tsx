import { VoiceBadge } from '@/components/common/voice-badge';

import type { AttendanceListProps, AttendanceMember } from '../types';
import {
  countPresent,
  groupMembersByVoice,
  type VoiceGroup,
} from '../utils';
import { AttendanceRow } from './attendance-row';

type AttendanceVoiceGroupsProps = AttendanceListProps & {
  // Tous les membres de l'événement : `members` est la liste filtrée par la
  // recherche, alors que « présents / membres » compte toute la voix.
  allMembers: AttendanceMember[];
};

// Cartes par voix du web (maquette web 01-Saisie-presences) : badge de la voix
// et « présents / membres » de la voix en tête de chaque carte. Quatre colonnes
// dès `xl` ; en dessous, deux, car les noms longs ne tiennent pas à quatre
// à côté de la barre latérale. Une recherche ne garde que les cartes qui ont
// un résultat.
export function AttendanceVoiceGroups({
  members,
  allMembers,
  present,
  disabled,
  onToggle,
}: AttendanceVoiceGroupsProps) {
  const voiceMembers = new Map(
    groupMembersByVoice(allMembers).map((group) => [group.key, group.members]),
  );
  const getVoiceMembers = (group: VoiceGroup) =>
    voiceMembers.get(group.key) ?? group.members;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2 xl:grid-cols-4">
      {groupMembersByVoice(members).map((group) => (
        <section
          key={group.key}
          aria-label={group.voice?.label ?? 'Pupitre non renseigné'}
          className="overflow-hidden rounded-2xl border bg-card"
        >
          <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
            {group.voice ? (
              <VoiceBadge voice={group.voice.value} />
            ) : (
              <span className="text-sm font-semibold text-muted-foreground">
                Pupitre non renseigné
              </span>
            )}
            <span className="text-base text-muted-foreground tabular-nums">
              {countPresent(getVoiceMembers(group), present)} /{' '}
              {getVoiceMembers(group).length}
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
