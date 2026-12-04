import { BookOpen } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// Bouton « Livrets » du répertoire (KAN-96), pour qui gère le répertoire
// (`RightGuard` de la page, KAN-114) : ouvre l'écran « Livrets ». Icône seule
// sous `lg`, à côté de « Catégories » ; le nom accessible est toujours
// « Livrets ».
export function LibrettiLink() {
  return (
    <Button
      asChild
      variant="outline"
      className="h-11 shrink-0 gap-2 rounded-xl border-input bg-card px-3 text-base font-semibold text-link hover:text-link lg:px-5 dark:bg-card"
    >
      <Link to={paths.libretti} aria-label="Livrets">
        <BookOpen aria-hidden className="size-5" />
        <span className="max-lg:sr-only">Livrets</span>
      </Link>
    </Button>
  );
}
