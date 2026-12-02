import { cn } from '@/lib/utils';

import { formatMassDate, formatMassTime, getMassDateParts } from '../utils';

type MassDateBlockProps = {
  date: string;
  // Heure de la messe (KAN-106), « 10:30 » ou null.
  time?: string | null;
  className?: string;
};

// Bloc date des messes (maquettes 05-Messes-et-PPTX/{mobile,web}/01-Liste-messes)
// : jour de la semaine, numéro et mois en capitales (« DIM. 25 OCT. »), puis
// l'heure quand la messe en a une (KAN-106, « 10 h 30 »). Le lecteur d'écran lit
// la date complète (« dimanche 25 octobre 2026 à 10 h 30 »). En sombre, `muted`
// est le gris des cartes : le bloc prend `secondary`.
export function MassDateBlock({ date, time, className }: MassDateBlockProps) {
  const { weekday, day, month } = getMassDateParts(date);
  const hour = time ? formatMassTime(time) : null;

  return (
    <time
      dateTime={date}
      className={cn(
        'flex w-13 shrink-0 flex-col items-center gap-0.5 rounded-xl bg-muted pt-1.5 pb-2 text-muted-foreground dark:bg-secondary',
        className,
      )}
    >
      <span className="sr-only">
        {formatMassDate(date)}
        {hour ? ` à ${hour}` : ''}
      </span>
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
      {hour ? (
        <span
          aria-hidden
          className="mt-1 text-[11px] leading-none font-bold whitespace-nowrap text-foreground tabular-nums"
        >
          {hour}
        </span>
      ) : null}
    </time>
  );
}
