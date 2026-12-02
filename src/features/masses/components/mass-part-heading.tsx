import type { MassPart } from '../types';
import { PartIcon } from './part-icon';

type MassPartHeadingProps = {
  part: MassPart;
  index: number;
};

// Résumé de l'ordre de chant sous le titre : « R · C1 · R · C2 », « Texte
// complet », ou ce qui manque.
function getSummaryLabel(part: MassPart): string {
  if (part.summary) {
    return part.summary;
  }

  return (part.song?.sections ?? []).length === 0
    ? 'Aucune parole saisie'
    : 'Aucune strophe chantée';
}

// Contenu de la carte d'une partie (maquettes 03-Composition-messe) :
// pictogramme du type de l'élément (KAN-105, à la place du numéro), nom de la
// partie en capitales, titre du chant et résumé, ou « Aucun chant choisi ».
export function MassPartHeading({ part, index }: MassPartHeadingProps) {
  return (
    <>
      <PartIcon filled={part.song !== null} />
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="block text-xs font-bold tracking-wider text-muted-foreground uppercase">
          {part.type?.name ?? `Partie ${index + 1}`}
        </span>
        {part.song ? (
          <>
            <span className="block font-heading text-xl leading-tight font-semibold wrap-anywhere text-foreground">
              {part.song.title}
            </span>
            <span className="block text-sm text-muted-foreground">
              {getSummaryLabel(part)}
            </span>
          </>
        ) : (
          <span className="block text-muted-foreground italic">
            Aucun chant choisi
          </span>
        )}
      </span>
    </>
  );
}
