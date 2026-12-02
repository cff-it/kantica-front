import { usePageInRange } from '@/hooks/use-page-in-range';

import { CreateMassDialog } from '../components/create-mass-dialog';
import { MassesConfigLink } from '../components/masses-config-link';
import { MassesResults } from '../components/masses-results';
import { MassesTabs } from '../components/masses-tabs';
import { useMasses } from '../hooks/use-masses';
import { useMassesFilters } from '../hooks/use-masses-filters';

// Messes (KAN-21, US-16), maquettes 05-Messes-et-PPTX/{mobile,web}/
// 01-Liste-messes : onglets « À venir » (par défaut) et « Passées », et
// « Nouvelle messe », pour tous les rôles ; « Réglages » (KAN-107) pour l'admin
// et la secrétaire.
export function MassesListPage() {
  const filters = useMassesFilters();
  const masses = useMasses(filters.query);
  usePageInRange(masses.data?.meta, filters.query.page ?? 1, filters.setPage);

  return (
    <>
      <header className="flex items-center justify-between gap-4 pb-5 lg:pb-6">
        <h1 className="min-w-0 text-4xl">Messes</h1>
        <div className="flex items-center gap-2">
          <MassesConfigLink />
          <CreateMassDialog />
        </div>
      </header>
      <MassesTabs
        value={filters.period}
        onChange={filters.setPeriod}
        className="mb-5 lg:mb-6"
      />
      <MassesResults
        query={masses}
        period={filters.period}
        onPageChange={filters.setPage}
      />
    </>
  );
}
