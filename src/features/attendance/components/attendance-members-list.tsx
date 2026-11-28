import type { AttendanceListProps } from '../types';
import { AttendanceRow } from './attendance-row';

// Liste mobile : une seule colonne, lignes d'un bord à l'autre de l'écran
// (`-mx-4` annule le `px-4` du layout), pastille de la voix à droite.
export function AttendanceMembersList({
  members,
  present,
  disabled,
  onToggle,
}: AttendanceListProps) {
  return (
    <ul className="-mx-4 divide-y border-y">
      {members.map((member) => (
        <li key={member.id}>
          <AttendanceRow
            member={member}
            checked={present.has(member.id)}
            disabled={disabled}
            showVoice
            onChange={(checked) => onToggle(member.id, checked)}
          />
        </li>
      ))}
    </ul>
  );
}
