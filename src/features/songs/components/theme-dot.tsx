import { cn } from '@/lib/utils';

type ThemeDotProps = {
  // Couleur du thème, `#rrggbb` validé par le back.
  color: string;
  className?: string;
};

// Pastille de couleur d'un thème liturgique (maquettes 03-Repertoire-et-voix :
// carré de 10 px aux coins arrondis). La couleur est une donnée choisie par
// l'admin (KAN-23), pas une couleur de la charte : style en ligne, aucun token
// possible. Un liseré discret (`ring-inset`, couleur du texte à 15 %) garde la
// pastille visible quand sa couleur est celle du fond (blanc en clair, nuit en
// sombre), sans changer les couleurs franches des maquettes. Décorative : le
// nom du thème est toujours écrit à côté.
export function ThemeDot({ color, className }: ThemeDotProps) {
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
