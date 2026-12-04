import { Tags } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// Bouton « Catégories » du répertoire (KAN-95, ancien « Thèmes » de KAN-23),
// pour qui gère le répertoire (`RightGuard` de la page, KAN-114) : ouvre
// l'écran « Catégories ». Icône seule sous `lg`, à côté de « + Ajouter » ; le
// nom accessible est toujours « Catégories de chants ».
export function CategoriesLink() {
  return (
    <Button
      asChild
      variant="outline"
      className="h-11 shrink-0 gap-2 rounded-xl border-input bg-card px-3 text-base font-semibold text-link hover:text-link lg:px-5 dark:bg-card"
    >
      <Link to={paths.songCategories} aria-label="Catégories de chants">
        <Tags aria-hidden className="size-5" />
        <span className="max-lg:sr-only">Catégories</span>
      </Link>
    </Button>
  );
}
