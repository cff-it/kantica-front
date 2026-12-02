import { Settings } from 'lucide-react';
import { Link } from 'react-router';

import { RoleGuard } from '@/components/common/role-guard';
import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// « Réglages » de la liste des messes (KAN-107) : la structure des messes,
// réservée à l'admin et à la secrétaire. Icône seule sous `lg`.
export function MassesConfigLink() {
  return (
    <RoleGuard roles={['admin', 'secretaire']}>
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
    </RoleGuard>
  );
}
