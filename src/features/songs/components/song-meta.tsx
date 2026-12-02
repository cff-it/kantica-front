import type { SongCategory, SongLibretto } from '../types';
import { CategoryBadges } from './category-badges';
import { CategoryDot } from './category-dot';

type SongMetaProps = {
  author: string | null;
  reference: string | null;
  categories: SongCategory[];
  libretti: SongLibretto[];
};

// Lignes sous le titre de la fiche : « Traditionnel · Cote 041 », la page du
// chant dans chaque livret (KAN-96 : « ● Livret bleu, p. 41 », toutes les
// pages), puis les badges des catégories (KAN-95, rangées par famille ;
// plusieurs possibles). Chaque partie est omise si elle manque, l'ensemble si
// tout manque. Pages et badges passent à la ligne sur un petit écran.
export function SongMeta({
  author,
  reference,
  categories,
  libretti,
}: SongMetaProps) {
  if (
    !author &&
    !reference &&
    categories.length === 0 &&
    libretti.length === 0
  ) {
    return null;
  }

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-base text-muted-foreground lg:mt-6">
      {author ? <span className="wrap-anywhere">{author}</span> : null}
      {author && reference ? <span aria-hidden>·</span> : null}
      {reference ? <span>Cote {reference}</span> : null}
      {libretti.length > 0 ? (
        <ul className="flex basis-full flex-wrap gap-x-4 gap-y-1">
          {libretti.map((libretto) => (
            <li
              key={libretto.id}
              className="inline-flex items-center gap-2 tabular-nums"
            >
              <CategoryDot color={libretto.color} />
              <span className="wrap-anywhere">
                {`${libretto.name}, p. ${libretto.page}`}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <CategoryBadges categories={categories} className="text-foreground" />
    </div>
  );
}
