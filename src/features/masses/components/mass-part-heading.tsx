import { getPartLabel, getTextExcerpt } from '../composition';
import { getElementKindOption } from '../elements';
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

// Contenu de la carte d'un élément (maquettes 03-Composition-messe) :
// pictogramme de son type (KAN-105, KAN-107 : à la place du numéro), libellé
// en capitales, puis, pour un élément qui accepte un chant, le titre du chant
// et son résumé, ou « Aucun chant choisi » ; pour un autre élément (lecture,
// prière, annonce…), son type et le début de son texte, ou « aucun texte
// saisi ». Une lecture du jour récupérée (KAN-109) montre sa référence, et le
// début de son titre plutôt que celui de son texte.
export function MassPartHeading({ part, index }: MassPartHeadingProps) {
  const kind = getElementKindOption(part.kind).label;
  const excerpt = part.title ?? part.text;

  return (
    <>
      <PartIcon kind={part.kind} filled={part.song !== null || Boolean(part.text)} />
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="block text-xs font-bold tracking-wider text-muted-foreground uppercase">
          {getPartLabel(part, index)}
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
        ) : part.allows_song ? (
          <span className="block text-muted-foreground italic">
            Aucun chant choisi
          </span>
        ) : (
          <span className="block text-muted-foreground">
            {kind} ·{' '}
            {excerpt ? (
              getTextExcerpt(excerpt)
            ) : (
              <span className="italic">aucun texte saisi</span>
            )}
          </span>
        )}
        {part.reference ? (
          <span className="block text-sm font-semibold text-muted-foreground lining-nums">
            {part.reference}
          </span>
        ) : null}
      </span>
    </>
  );
}
