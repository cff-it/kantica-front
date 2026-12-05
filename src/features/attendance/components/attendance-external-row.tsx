import { getExternalTypeLabel } from '@/features/members';

import type { AttendanceExternal } from '../types';
import { AttendanceCheckRow } from './attendance-check-row';

type AttendanceExternalRowProps = {
  external: AttendanceExternal;
  // Membre qui l'invite (« invitation de Hery Rabe ») ; null sans invitation.
  hostName: string | null;
  checked: boolean;
  disabled: boolean;
  // En retrait sous le membre qui l'invite (tableau des inscrits).
  indented?: boolean;
  onChange: (checked: boolean) => void;
};

// Un externe de la saisie (KAN-121) : prénom en gras, nom, puis « Externe ·
// Famille » et l'invitation, s'il y en a une. La ligne dit « Externe » : dans
// le tableau, membres et externes se suivent.
export function AttendanceExternalRow({
  external,
  hostName,
  checked,
  disabled,
  indented = false,
  onChange,
}: AttendanceExternalRowProps) {
  return (
    <AttendanceCheckRow
      checked={checked}
      disabled={disabled}
      indented={indented}
      onChange={onChange}
    >
      {external.first_name ? (
        <span className="font-semibold">{external.first_name} </span>
      ) : null}
      {external.last_name}
      {/* Virgule lue seulement : sans elle, le nom de la case collerait le nom
          et « Externe ». */}
      <span className="sr-only">, </span>
      <span className="block text-base text-muted-foreground">
        {`Externe · ${getExternalTypeLabel(external.type)}`}
        {hostName ? ` · invitation de ${hostName}` : null}
      </span>
    </AttendanceCheckRow>
  );
}
