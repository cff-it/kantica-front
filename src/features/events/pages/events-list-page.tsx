import { useCurrentUser } from '@/features/auth';
import { usePageInRange } from '@/hooks/use-page-in-range';
import { hasRight } from '@/lib/rights';

import { EventTypeFilter } from '../components/event-type-filter';
import { EventsHeader } from '../components/events-header';
import { EventsResults } from '../components/events-results';
import { EventsTabs } from '../components/events-tabs';
import { ToRecordResults } from '../components/to-record-results';
import { useEventTypes } from '../hooks/use-event-types';
import { useEvents } from '../hooks/use-events';
import { useEventsFilters } from '../hooks/use-events-filters';
import { useEventsToRecord } from '../hooks/use-events-to-record';

// « Répétitions et événements » (`/events`, KAN-118), pour tous les rôles :
// onglets « À venir » (en cours d'abord) et « Passés », et, avec le droit
// « saisir les présences », « À saisir », qui remplace l'écran « Présences » de
// KAN-12 ; filtre par type ; 20 événements par page. Onglet, type et page sont
// dans l'adresse. Une ligne ouvre la fiche ; une ligne « À saisir », la saisie.
export function EventsListPage() {
  const { data: user } = useCurrentUser();
  const canRecord = hasRight(user, 'record_attendances');
  const filters = useEventsFilters(canRecord);
  const types = useEventTypes();
  // Le type de l'adresse ne part qu'une fois la liste des types connue : un
  // type inconnu (adresse modifiée à la main) est ignoré, le back le
  // refuserait. Si les types ne se chargent pas, la liste part sans filtre.
  const typesKnown = types.data !== undefined || types.isError;
  const waitingForTypes = filters.type !== undefined && !typesKnown;
  const type = types.data?.some(({ id }) => id === filters.type)
    ? filters.type
    : undefined;
  const toRecord = filters.tab === 'to-record';
  const query = { ...filters.query, type };
  const events = useEvents(query, !toRecord && !waitingForTypes);
  const eventsToRecord = useEventsToRecord(type, toRecord && !waitingForTypes);
  // Page devenue trop grande (événements supprimés entre-temps) : retour à la
  // dernière.
  usePageInRange(
    toRecord ? undefined : events.data?.meta,
    query.page ?? 1,
    filters.setPage,
  );

  return (
    <div className="space-y-6">
      <EventsHeader />
      <div className="space-y-4">
        <EventsTabs
          value={filters.tab}
          canRecord={canRecord}
          onChange={filters.setTab}
        />
        {types.data ? (
          <EventTypeFilter
            types={types.data}
            value={type}
            onChange={filters.setType}
          />
        ) : null}
      </div>
      {toRecord ? (
        <ToRecordResults
          query={eventsToRecord}
          filtered={type !== undefined}
        />
      ) : (
        <EventsResults
          query={events}
          period={query.period}
          filtered={type !== undefined}
          canManage={hasRight(user, 'manage_events')}
          onPageChange={filters.setPage}
        />
      )}
    </div>
  );
}
