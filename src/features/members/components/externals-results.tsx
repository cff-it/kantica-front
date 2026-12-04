import type { UseQueryResult } from '@tanstack/react-query';

import { ListPagination } from '@/components/common/list-pagination';
import { Button } from '@/components/ui/button';
import { isPageOutOfRange } from '@/hooks/use-page-in-range';
import { isForbiddenError } from '@/lib/api-errors';
import { cn } from '@/lib/utils';

import type { External, ExternalsPage } from '../types';
import { ExternalsList } from './externals-list';

type ExternalsResultsProps = {
  query: UseQueryResult<ExternalsPage>;
  // Une recherche ou un filtre est actif : change le message d'une liste vide.
  filtered: boolean;
  onPageChange: (page: number) => void;
  onEdit: (external: External, opener: HTMLElement) => void;
  onDelete: (external: External, opener: HTMLElement) => void;
};

// Résultat de la liste des externes (KAN-115) : chargement, erreur, liste
// vide, ou la liste avec sa pagination (comme `MembersResults`).
export function ExternalsResults({
  query,
  filtered,
  onPageChange,
  onEdit,
  onDelete,
}: ExternalsResultsProps) {
  if (query.isPending) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement des externes…
      </p>
    );
  }

  if (query.isError) {
    const forbidden = isForbiddenError(query.error);

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-12 text-center"
      >
        <p className="text-destructive">
          {forbidden
            ? "Vous n'avez pas le droit de voir les externes."
            : 'Impossible de charger les externes.'}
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

  const { data: externals, meta } = query.data;

  // Page devenue trop grande (des externes supprimés pendant qu'on était en
  // page 3) : la page revient à la dernière (`usePageInRange`), le temps que
  // cette page arrive. Toute autre liste vide tombe sur le message ci-dessous.
  if (externals.length === 0 && isPageOutOfRange(meta)) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement des externes…
      </p>
    );
  }

  if (externals.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        {filtered
          ? 'Aucun externe ne correspond à votre recherche.'
          : 'Aucun externe pour le moment.'}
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
      <ExternalsList
        externals={externals}
        onEdit={onEdit}
        onDelete={onDelete}
      />
      <ListPagination
        page={meta.current_page}
        lastPage={meta.last_page}
        onPageChange={onPageChange}
      />
    </div>
  );
}
