import { cn } from '@/lib/utils';

type CategoryDotProps = {
  // Couleur de la catégorie, `#rrggbb` validé par le back.
  color: string;
  className?: string;
};

// Pastille de couleur d'une catégorie (maquettes 03-Repertoire-et-voix : carré
// de 10 px aux coins arrondis). La couleur est une donnée choisie par l'admin
// (KAN-95, ou la couleur liturgique d'un temps), pas une couleur de la charte :
// style en ligne, aucun token possible. Un liseré discret (`ring-inset`,
// couleur du texte à 15 %) garde la pastille visible quand sa couleur est
// celle du fond. Décorative : le nom de la catégorie est toujours écrit à côté.
export function CategoryDot({ color, className }: CategoryDotProps) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: color }}
      className={cn(
        'inline-block size-2.5 shrink-0 rounded-[3px] ring-1 ring-foreground/15 ring-inset',
        className,
      )}
    />
  );
}
