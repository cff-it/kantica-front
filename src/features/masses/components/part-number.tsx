import { cn } from '@/lib/utils';

type PartNumberProps = {
  number: number;
  // La partie a un cantique : pastille bleue pleine ; sinon, contour en
  // pointillés (maquette web, Communion vide).
  filled: boolean;
};

// Numéro d'une partie dans l'ordre liturgique, décoratif : le nom de la partie
// est écrit à côté.
export function PartNumber({ number, filled }: PartNumberProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums',
        filled
          ? 'bg-primary text-primary-foreground'
          : 'border-2 border-dashed border-input text-muted-foreground',
      )}
    >
      {number}
    </span>
  );
}
