import type { UseQueryResult } from '@tanstack/react-query';

import { ListPagination } from '@/components/common/list-pagination';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth';
import { isPageOutOfRange } from '@/hooks/use-page-in-range';
import { isForbiddenError } from '@/lib/api-errors';
import { hasRight } from '@/lib/rights';
import { cn } from '@/lib/utils';

import type { AttendanceOverview } from '../types';
import { getPageMeta } from '../utils';
import { AttendanceOverviewGroups } from './attendance-overview-groups';

type AttendanceOverviewResultsProps = {
  query: UseQueryResult<AttendanceOverview>;
  // Un filtre de type est actif : change le message d'une liste vide.
  filtered: boolean;
  onPageChange: (page: number) => void;
};

// Résultat de l'écran « Présences » : chargement, erreur, aucun événement, ou
// les groupes avec la pagination de « Déjà saisis ». Pendant un changement de
// filtre ou de page, les groupes précédents restent affichés, estompés
// (`keepPreviousData`). Sans événement, la liste vide ne renvoie à « Nouvel
// événement » que si le compte le voit (droit « gérer les événements »,
// KAN-114).
export function AttendanceOverviewResults({
  query,
  filtered,
  onPageChange,
}: AttendanceOverviewResultsProps) {
  const { data: user } = useCurrentUser();

  if (query.isPending) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement des événements…
      </p>
    );
  }

  // Un refus (403) ne se règle pas en réessayant : pas de « Réessayer ».
  if (query.isError) {
    const forbidden = isForbiddenError(query.error);

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-12 text-center"
      >
        <p className="text-destructive">
          {forbidden
            ? 'Vous n\'avez pas accès aux présences.'
            : 'Impossible de charger les événements.'}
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

  const { data, meta } = query.data;
  const { to_record: toRecord, upcoming, recorded } = meta.counts;

  // Page de « Déjà saisis » devenue trop grande : la page revient à la
  // dernière (`usePageInRange`), le temps que cette page arrive. Sans ce cas,
  // « Aucun événement » ou une liste sans « Déjà saisis » s'afficherait à tort.
  if (data.recorded.length === 0 && isPageOutOfRange(getPageMeta(meta))) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement des événements…
      </p>
    );
  }

  if (toRecord + upcoming + recorded === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        {filtered
          ? 'Aucun événement de ce type pour le moment.'
          : hasRight(user, 'manage_events')
            ? 'Aucun événement pour le moment. Créez-en un avec « Nouvel événement ».'
            : 'Aucun événement pour le moment.'}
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
      <AttendanceOverviewGroups overview={query.data} />
      <ListPagination
        page={meta.page}
        lastPage={meta.last_page}
        onPageChange={onPageChange}
      />
    </div>
  );
}
