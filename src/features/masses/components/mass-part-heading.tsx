import type { MassPart } from '../types';
import { PartNumber } from './part-number';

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
    : 'Aucune section chantée';
}

// Contenu de la carte d'une partie (maquettes 03-Composition-messe) : pastille
// numérotée, nom de la partie en capitales, titre du cantique et résumé, ou
// « Aucun cantique choisi ».
export function MassPartHeading({ part, index }: MassPartHeadingProps) {
  return (
    <>
      <PartNumber number={index + 1} filled={part.song !== null} />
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
            Aucun cantique choisi
          </span>
        )}
      </span>
    </>
  );
}
