import { usePageInRange } from '@/hooks/use-page-in-range';

import { AttendanceOverviewHeader } from '../components/attendance-overview-header';
import { AttendanceOverviewResults } from '../components/attendance-overview-results';
import { EventTypeFilter } from '../components/event-type-filter';
import { useAttendanceFilters } from '../hooks/use-attendance-filters';
import { useAttendanceOverview } from '../hooks/use-attendance-overview';
import { getPageMeta } from '../utils';

// Écran « Présences » (KAN-12, maquettes
// 04-Presence-et-classements/{mobile,web}/05 et 04-Choix-evenement-presences) :
// choix de l'événement dont on saisit les présences, et création d'un
// événement. Ouvert depuis « Présences et Classements » > « Saisir les
// présences ».
export function AttendanceOverviewPage() {
  const filters = useAttendanceFilters();
  const overview = useAttendanceOverview(filters.query);
  const meta = overview.data?.meta;
  // Page de « Déjà saisis » devenue trop grande : retour à la dernière.
  usePageInRange(
    meta ? getPageMeta(meta) : undefined,
    filters.query.page ?? 1,
    filters.setPage,
  );

  return (
    <div className="space-y-6">
      <AttendanceOverviewHeader />
      <EventTypeFilter value={filters.type} onChange={filters.setType} />
      <AttendanceOverviewResults
        query={overview}
        filtered={filters.type !== undefined}
        onPageChange={filters.setPage}
      />
    </div>
  );
}
