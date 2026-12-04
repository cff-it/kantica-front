import { Music } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// Bouton « Messes chantées » du répertoire (KAN-99), pour qui gère le
// répertoire (`RightGuard` de la page, KAN-114) : ouvre l'écran « Messes
// chantées ». Icône seule sous `lg` ; le nom accessible est toujours « Messes
// chantées ».
export function MassSettingsLink() {
  return (
    <Button
      asChild
      variant="outline"
      className="h-11 shrink-0 gap-2 rounded-xl border-input bg-card px-3 text-base font-semibold text-link hover:text-link lg:px-5 dark:bg-card"
    >
      <Link to={paths.massSettings} aria-label="Messes chantées">
        <Music aria-hidden className="size-5" />
        <span className="max-lg:sr-only">Messes chantées</span>
      </Link>
    </Button>
  );
}
