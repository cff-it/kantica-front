import { Settings } from 'lucide-react';
import { Link } from 'react-router';

import { RightGuard } from '@/components/common/right-guard';
import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// « Réglages » de la liste des messes (KAN-107) : la structure des messes et
// l'heure habituelle, avec le droit « régler les messes » (KAN-114). Icône
// seule sous `lg`.
export function MassesConfigLink() {
  return (
    <RightGuard rights={['configure_masses']}>
      <Button
        asChild
        variant="outline"
        className="h-11 shrink-0 gap-2 rounded-xl px-3 text-base font-semibold text-link lg:px-4"
      >
        <Link to={paths.massesConfig}>
          <Settings aria-hidden className="size-5" />
          <span className="max-lg:sr-only">Réglages</span>
        </Link>
      </Button>
    </RightGuard>
  );
}
