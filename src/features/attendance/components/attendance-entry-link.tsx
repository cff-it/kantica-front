import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

import { paths } from '@/lib/paths';
import { cn } from '@/lib/utils';

// Entrée de l'écran « Présences et Classements » vers le choix de l'événement
// dont on saisit les présences (KAN-12). Toute la ligne est le lien, avec le
// chevron de fin de ligne (décoratif), comme les lignes du Profil. Réservée au
// droit « saisir les présences » (KAN-114) : la page l'enveloppe dans un
// `RightGuard`.
export function AttendanceEntryLink() {
  return (
    <Link
      to={paths.attendances}
      className={cn(
        'flex min-h-16 items-center justify-between gap-4 rounded-2xl border',
        'bg-card px-6 py-4 transition-colors hover:bg-muted/50',
        'outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
      )}
    >
      <span className="text-lg font-semibold">Saisir les présences</span>
      <ChevronRight
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground"
      />
    </Link>
  );
}
