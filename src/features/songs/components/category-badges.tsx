import { cn } from '@/lib/utils';

import type { SongCategory } from '../types';
import { CategoryDot } from './category-dot';

type CategoryBadgesProps = {
  categories: SongCategory[];
  className?: string;
};

// Badges des catégories d'un chant (fiche et colonne « Catégories » du
// répertoire web) : contour, pastille de couleur et nom, dans l'ordre reçu du
// back, c'est-à-dire rangés par famille (temps liturgiques, ordinaire de la
// liturgie, thèmes ; KAN-95). Ils passent à la ligne au besoin. Rien n'est
// affiché sans catégorie.
export function CategoryBadges({ categories, className }: CategoryBadgesProps) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)}>
      {categories.map((category) => (
        <li
          key={category.id}
          className="inline-flex h-7 items-center gap-1.5 rounded-lg border bg-background px-2 text-sm font-semibold"
        >
          <CategoryDot color={category.color} />
          {category.name}
        </li>
      ))}
    </ul>
  );
}
