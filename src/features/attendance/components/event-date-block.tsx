import { cn } from '@/lib/utils';

import { getEventDateParts } from '../utils';

type EventDateBlockProps = {
  dateStart: string;
  // Événement à saisir : bloc bleu. Les autres sont gris.
  highlighted?: boolean;
  // Événement pas encore ouvert : bloc estompé.
  dimmed?: boolean;
};

// Bloc date des lignes de l'écran « Présences » : jour de la semaine, numéro et
// mois (« SAM. 7 nov. »), à l'heure de la chorale.
export function EventDateBlock({
  dateStart,
  highlighted = false,
  dimmed = false,
}: EventDateBlockProps) {
  const { weekday, day, month } = getEventDateParts(dateStart);

  return (
    <div
      className={cn(
        'flex w-14 shrink-0 flex-col items-center rounded-xl py-1.5 lg:w-16',
        highlighted
          ? 'bg-secondary text-secondary-foreground'
          : 'bg-muted text-muted-foreground',
        dimmed && 'opacity-60',
      )}
    >
      <span className="text-xs leading-none font-bold tracking-wider uppercase">
        {weekday}
      </span>
      {/* Chiffres alignés (`lining-nums`) : ceux de Cormorant Garamond sont
          elzéviriens par défaut, « 15 » se lirait « I5 » (comme la maquette). */}
      <span className="font-heading text-3xl leading-tight font-semibold lining-nums">
        {day}
      </span>
      <span className="text-sm leading-none">{month}</span>
    </div>
  );
}
