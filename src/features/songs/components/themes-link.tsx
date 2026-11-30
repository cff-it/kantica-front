import { Tags } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// Bouton « Thèmes » du répertoire (KAN-23), réservé à l'admin (`RoleGuard` de
// la page) : ouvre l'écran « Thèmes liturgiques ». Icône seule sous `lg`, à côté
// de « + Ajouter » ; le nom accessible est toujours « Thèmes liturgiques ».
export function ThemesLink() {
  return (
    <Button
      asChild
      variant="outline"
      className="h-11 shrink-0 gap-2 rounded-xl border-input bg-card px-3 text-base font-semibold text-link hover:text-link lg:px-5 dark:bg-card"
    >
      <Link to={paths.songThemes} aria-label="Thèmes liturgiques">
        <Tags aria-hidden className="size-5" />
        <span className="max-lg:sr-only">Thèmes</span>
      </Link>
    </Button>
  );
}
