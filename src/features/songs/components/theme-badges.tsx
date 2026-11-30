import { cn } from '@/lib/utils';

import type { LiturgicalTheme } from '../types';
import { ThemeDot } from './theme-dot';

type ThemeBadgesProps = {
  themes: LiturgicalTheme[];
  className?: string;
};

// Badges des thèmes liturgiques d'un cantique (maquettes « Fiche cantique » et
// colonne Thème du répertoire web) : contour, pastille de couleur et nom. Un
// cantique peut en avoir plusieurs (KAN-23) : ils passent à la ligne au besoin.
// Rien n'est affiché sans thème.
export function ThemeBadges({ themes, className }: ThemeBadgesProps) {
  if (themes.length === 0) {
    return null;
  }

  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)}>
      {themes.map((theme) => (
        <li
          key={theme.id}
          className="inline-flex h-7 items-center gap-1.5 rounded-lg border bg-background px-2 text-sm font-semibold"
        >
          <ThemeDot color={theme.color} />
          {theme.name}
        </li>
      ))}
    </ul>
  );
}
