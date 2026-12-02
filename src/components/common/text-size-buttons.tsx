import { Button } from '@/components/ui/button';
import type { LyricsSize } from '@/hooks/use-lyrics-size';
import { cn } from '@/lib/utils';

type TextSizeButtonsProps = {
  size: LyricsSize;
  // Classes ajoutées aux deux boutons : posés sur une carte (« Préférences »),
  // ils prennent un contour, `muted` ayant en sombre la couleur des cartes.
  className?: string;
};

// Carrés gris de 44 px de la maquette « Fiche cantique », coins de 12 px. À la
// borne, `aria-disabled` plutôt que `disabled` : un bouton désactivé perdrait le
// focus, et l'utilisateur du clavier qui appuie encore sur « A+ » se
// retrouverait en haut de la page. Le clic n'y fait alors plus rien (cran borné).
const BUTTON =
  'size-11 rounded-xl bg-muted font-bold text-foreground hover:bg-input/70 aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-muted dark:hover:bg-input dark:aria-disabled:hover:bg-muted';

// « A− » et « A+ » de la fiche du chant et de « Préférences » (KAN-103) :
// réduisent ou agrandissent les paroles d'un cran (`useLyricsSize`). Le « A+ »
// est dessiné plus grand que le « A− », comme sur les maquettes.
export function TextSizeButtons({ size, className }: TextSizeButtonsProps) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        aria-label="Réduire le texte"
        aria-disabled={!size.canShrink}
        onClick={size.shrink}
        className={cn(BUTTON, 'text-[15px]', className)}
      >
        <span aria-hidden>A−</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        aria-label="Agrandir le texte"
        aria-disabled={!size.canGrow}
        onClick={size.grow}
        className={cn(BUTTON, 'text-xl', className)}
      >
        <span aria-hidden>A+</span>
      </Button>
    </>
  );
}
