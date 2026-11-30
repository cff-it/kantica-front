import { cn } from '@/lib/utils';

import { formatMassDate, getMassDateParts } from '../utils';

type MassDateBlockProps = {
  date: string;
  className?: string;
};

// Bloc date des messes (maquettes 05-Messes-et-PPTX/{mobile,web}/01-Liste-messes)
// : jour de la semaine, numéro et mois en capitales (« DIM. 25 OCT. »). Le
// lecteur d'écran lit la date complète (« dimanche 25 octobre 2026 »). En
// sombre, `muted` est le gris des cartes : le bloc prend `secondary`.
export function MassDateBlock({ date, className }: MassDateBlockProps) {
  const { weekday, day, month } = getMassDateParts(date);

  return (
    <time
      dateTime={date}
      className={cn(
        'flex w-13 shrink-0 flex-col items-center gap-0.5 rounded-xl bg-muted pt-1.5 pb-2 text-muted-foreground dark:bg-secondary',
        className,
      )}
    >
      <span className="sr-only">{formatMassDate(date)}</span>
      <span aria-hidden className="text-[11px] leading-none font-bold uppercase">
        {weekday}
      </span>
      <span
        aria-hidden
        className="text-[22px] leading-none font-bold text-foreground tabular-nums"
      >
        {day}
      </span>
      <span aria-hidden className="text-[11px] leading-none font-bold uppercase">
        {month}
      </span>
    </time>
  );
}
