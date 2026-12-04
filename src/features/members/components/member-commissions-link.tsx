import { KeyRound } from 'lucide-react';
import { Link } from 'react-router';

import { RoleGuard } from '@/components/common/role-guard';
import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';
import { cn } from '@/lib/utils';

// Bouton « Commissions et droits » de la liste des membres (KAN-114), à côté
// de « Gestion des rôles » : fonction d'admin, masquée pour les autres (la
// route et le back la refusent aussi).
export function MemberCommissionsLink({ className }: { className?: string }) {
  return (
    <RoleGuard roles={['admin']}>
      <Button
        asChild
        variant="outline"
        className={cn(
          'h-12 w-full gap-2 rounded-xl px-5 text-base font-semibold text-link sm:w-auto',
          className,
        )}
      >
        <Link to={paths.memberCommissions}>
          <KeyRound aria-hidden className="size-5" />
          Commissions et droits
        </Link>
      </Button>
    </RoleGuard>
  );
}
