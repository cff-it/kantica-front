import { cn } from '@/lib/utils';

type MyPresenceBadgeProps = {
  present: boolean;
  className?: string;
};

// Présence du compte connecté à un événement saisi (`me.present`) : « Présent »
// ou « Absent », aux couleurs de l'historique de présence (KAN-22).
export function MyPresenceBadge({ present, className }: MyPresenceBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-3 py-0.5 text-base font-semibold',
        present
          ? 'bg-attendance-present text-attendance-present-foreground'
          : 'bg-attendance-absent text-attendance-absent-foreground',
        className,
      )}
    >
      {present ? 'Présent' : 'Absent'}
    </span>
  );
}
