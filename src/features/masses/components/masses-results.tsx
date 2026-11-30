import type { UseQueryResult } from '@tanstack/react-query';

import { ListPagination } from '@/components/common/list-pagination';
import { Button } from '@/components/ui/button';
import { isPageOutOfRange } from '@/hooks/use-page-in-range';
import { isForbiddenError } from '@/lib/api-errors';
import { cn } from '@/lib/utils';

import type { MassesPage, MassPeriod } from '../types';
import { getEmptyMassesLabel } from '../utils';
import { MassesList } from './masses-list';

type MassesResultsProps = {
  query: UseQueryResult<MassesPage>;
  period: MassPeriod;
  onPageChange: (page: number) => void;
};

// Résultat de la liste des messes : chargement, erreur, liste vide, ou la liste
// avec sa pagination (comme le répertoire). Pendant un changement d'onglet ou
// de page, la liste précédente reste affichée, estompée (`keepPreviousData`).
export function MassesResults({
  query,
  period,
  onPageChange,
}: MassesResultsProps) {
  if (query.isPending) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement des messes…
      </p>
    );
  }

  // Un refus (403 : compte sans rôle) ne se règle pas en réessayant.
  if (query.isError) {
    const forbidden = isForbiddenError(query.error);

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-12 text-center"
      >
        <p className="text-destructive">
          {forbidden
            ? "Votre compte n'a pas accès aux messes."
            : 'Impossible de charger les messes.'}
        </p>
        {forbidden ? null : (
          <Button
            variant="outline"
            className="h-12 rounded-xl px-5 text-base font-semibold"
            onClick={() => void query.refetch()}
          >
            Réessayer
          </Button>
        )}
      </div>
    );
  }

  const { data: masses, meta } = query.data;

  // Page devenue trop grande (messes supprimées entre-temps) : la page revient
  // à la dernière (`usePageInRange`), le temps que cette page arrive.
  if (masses.length === 0 && isPageOutOfRange(meta)) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement des messes…
      </p>
    );
  }

  if (masses.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        {getEmptyMassesLabel(period)}
      </p>
    );
  }

  return (
    <div
      aria-busy={query.isPlaceholderData || undefined}
      className={cn(
        'transition-opacity',
        query.isPlaceholderData && 'opacity-60',
      )}
    >
      <MassesList masses={masses} />
      <ListPagination
        page={meta.current_page}
        lastPage={meta.last_page}
        onPageChange={onPageChange}
      />
    </div>
  );
}
