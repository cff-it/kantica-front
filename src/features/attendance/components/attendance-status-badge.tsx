import { cn } from '@/lib/utils';

// Badge de statut d'une ligne de l'historique (KAN-22, maquettes
// 02-Historique-presence) : « Présent » en bleu, « Absent » en gris. Pastille
// de 30 px sous `lg`, de 26 px dès `lg` (texte en 14 px, comme les repères du
// tableau web).
export function AttendanceStatusBadge({ present }: { present: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-7.5 shrink-0 items-center rounded-full px-3.5 text-base font-bold',
        'lg:h-6.5 lg:rounded-lg lg:px-2.5 lg:text-sm',
        present
          ? 'bg-attendance-present text-attendance-present-foreground'
          : 'bg-attendance-absent text-attendance-absent-foreground',
      )}
    >
      {present ? 'Présent' : 'Absent'}
    </span>
  );
}
