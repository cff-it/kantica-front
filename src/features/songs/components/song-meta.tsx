import type { LiturgicalTheme } from '../types';
import { ThemeBadges } from './theme-badges';

type SongMetaProps = {
  author: string | null;
  reference: string | null;
  themes: LiturgicalTheme[];
};

// Ligne sous le titre de la fiche : « Traditionnel · Réf. 041 » puis les badges
// des thèmes liturgiques (KAN-23, « Noël » sur la maquette ; plusieurs
// possibles). Chaque partie est omise si elle manque, la ligne entière si tout
// manque. Les badges passent à la ligne sur un petit écran.
export function SongMeta({ author, reference, themes }: SongMetaProps) {
  if (!author && !reference && themes.length === 0) {
    return null;
  }

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-base text-muted-foreground lg:mt-6">
      {author ? <span className="wrap-anywhere">{author}</span> : null}
      {author && reference ? <span aria-hidden>·</span> : null}
      {reference ? <span>Cote {reference}</span> : null}
      <ThemeBadges themes={themes} className="text-foreground" />
    </div>
  );
}
