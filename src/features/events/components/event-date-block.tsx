import { getChoirDateParts } from '@/lib/choir-time';
import { cn } from '@/lib/utils';

type EventDateBlockProps = {
  dateStart: string;
  // Événement à saisir ou en cours : bloc bleu. Les autres sont gris.
  highlighted?: boolean;
  // Événement annulé : bloc estompé.
  dimmed?: boolean;
};

// Bloc date des lignes d'événements : jour de la semaine, numéro et mois
// (« SAM. 7 nov. »), à l'heure de la chorale (KAN-12, KAN-118).
export function EventDateBlock({
  dateStart,
  highlighted = false,
  dimmed = false,
}: EventDateBlockProps) {
  const { weekday, day, month } = getChoirDateParts(dateStart);

  return (
    <div
      aria-hidden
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
          elzéviriens par défaut, « 15 » se lirait « I5 ». */}
      <span className="font-heading text-3xl leading-tight font-semibold lining-nums">
        {day}
      </span>
      <span className="text-sm leading-none">{month}</span>
    </div>
  );
}
