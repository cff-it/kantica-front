import type { UseQueryResult } from '@tanstack/react-query';
import { useLocation } from 'react-router';

import { ListPagination } from '@/components/common/list-pagination';
import { isPageOutOfRange } from '@/hooks/use-page-in-range';
import { isForbiddenError } from '@/lib/api-errors';
import { cn } from '@/lib/utils';

import type { EventPeriod, EventsPage } from '../types';
import { EventRow } from './event-row';
import { ListMessage } from './list-message';

type EventsResultsProps = {
  query: UseQueryResult<EventsPage>;
  period: EventPeriod;
  // Un filtre de type est actif : change le message d'une liste vide.
  filtered: boolean;
  // Droit « gérer les événements » : la liste vide renvoie à « Nouvel
  // événement ».
  canManage: boolean;
  onPageChange: (page: number) => void;
};

function getEmptyMessage(
  period: EventPeriod,
  filtered: boolean,
  canManage: boolean,
): string {
  if (period === 'past') {
    return filtered
      ? 'Aucun événement passé de ce type.'
      : 'Aucun événement passé.';
  }

  if (filtered) {
    return 'Aucun événement à venir de ce type.';
  }

  return canManage
    ? 'Aucun événement à venir. Créez-en un avec « Nouvel événement ».'
    : 'Aucun événement à venir.';
}

// Onglets « À venir » et « Passés » (KAN-118) : chargement, erreur, liste vide,
// ou les événements (20 par page) et la pagination. Pendant un changement
// d'onglet, de type ou de page, la liste précédente reste affichée, estompée
// (`keepPreviousData`).
export function EventsResults({
  query,
  period,
  filtered,
  canManage,
  onPageChange,
}: EventsResultsProps) {
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;

  if (query.isPending) {
    return <ListMessage kind="loading">Chargement des événements…</ListMessage>;
  }

  // Un refus (403) ne se règle pas en réessayant : pas de « Réessayer ».
  if (query.isError) {
    return isForbiddenError(query.error) ? (
      <ListMessage kind="error">
        Votre compte n&apos;a pas accès aux événements.
      </ListMessage>
    ) : (
      <ListMessage kind="error" onRetry={() => void query.refetch()}>
        Impossible de charger les événements.
      </ListMessage>
    );
  }

  const { data: events, meta } = query.data;

  // Page devenue trop grande (événements supprimés entre-temps) : la page
  // revient à la dernière (`usePageInRange`), le temps que celle-ci arrive.
  if (events.length === 0 && isPageOutOfRange(meta)) {
    return <ListMessage kind="loading">Chargement des événements…</ListMessage>;
  }

  if (events.length === 0) {
    return (
      <ListMessage kind="empty">
        {getEmptyMessage(period, filtered, canManage)}
      </ListMessage>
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
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
        {events.map((event) => (
          <EventRow
            key={event.id}
            event={event}
            showPresence={period === 'past'}
            showSubscription={period === 'upcoming'}
            from={from}
          />
        ))}
      </ul>
      <ListPagination
        page={meta.current_page}
        lastPage={meta.last_page}
        onPageChange={onPageChange}
      />
    </div>
  );
}
