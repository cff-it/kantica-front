import { UsersRound } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';
import { cn } from '@/lib/utils';

// Bouton « Externes » de la liste des membres (KAN-115), après « Exporter » :
// les externes sont gérés par ceux qui gèrent les membres (décision du cadrage
// du lot 7), donc par tous ceux qui voient cette liste.
export function MemberExternalsLink({ className }: { className?: string }) {
  return (
    <Button
      asChild
      variant="outline"
      className={cn(
        'h-12 w-full gap-2 rounded-xl px-5 text-base font-semibold text-link sm:w-auto',
        className,
      )}
    >
      <Link to={paths.memberExternals}>
        <UsersRound aria-hidden className="size-5" />
        Externes
      </Link>
    </Button>
  );
}
