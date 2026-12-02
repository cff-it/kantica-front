import type { SongCategory } from '../types';
import { CategoryBadges } from './category-badges';

type SongMetaProps = {
  author: string | null;
  reference: string | null;
  categories: SongCategory[];
};

// Ligne sous le titre de la fiche : « Traditionnel · Cote 041 » puis les badges
// des catégories (KAN-95, rangées par famille ; plusieurs possibles). Chaque partie est omise si elle manque, la ligne entière si tout
// manque. Les badges passent à la ligne sur un petit écran.
export function SongMeta({ author, reference, categories }: SongMetaProps) {
  if (!author && !reference && categories.length === 0) {
    return null;
  }

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-base text-muted-foreground lg:mt-6">
      {author ? <span className="wrap-anywhere">{author}</span> : null}
      {author && reference ? <span aria-hidden>·</span> : null}
      {reference ? <span>Cote {reference}</span> : null}
      <CategoryBadges categories={categories} className="text-foreground" />
    </div>
  );
}
