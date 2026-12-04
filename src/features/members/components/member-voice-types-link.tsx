import { MicVocal } from 'lucide-react';
import { Link } from 'react-router';

import { RoleGuard } from '@/components/common/role-guard';
import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';
import { cn } from '@/lib/utils';

// Bouton « Types de voix » de la liste des membres (KAN-116), après
// « Commissions et droits » : les listes de types de chaque pupitre sont
// réservées à l'admin (décision du cadrage du lot 7), masqué pour les autres
// (la route et le back le refusent aussi).
export function MemberVoiceTypesLink({ className }: { className?: string }) {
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
        <Link to={paths.memberVoiceTypes}>
          <MicVocal aria-hidden className="size-5" />
          Types de voix
        </Link>
      </Button>
    </RoleGuard>
  );
}
