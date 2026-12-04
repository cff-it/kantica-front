import { RightGuard } from '@/components/common/right-guard';
import { usePageInRange } from '@/hooks/use-page-in-range';

import { CreateMassDialog } from '../components/create-mass-dialog';
import { MassesConfigLink } from '../components/masses-config-link';
import { MassesResults } from '../components/masses-results';
import { MassesTabs } from '../components/masses-tabs';
import { useMasses } from '../hooks/use-masses';
import { useMassesFilters } from '../hooks/use-masses-filters';

// Messes (KAN-21, US-16), maquettes 05-Messes-et-PPTX/{mobile,web}/
// 01-Liste-messes : onglets « À venir » (par défaut) et « Passées », pour tous
// les rôles ; « Nouvelle messe » avec le droit « modifier les messes » et
// « Réglages » (KAN-107) avec le droit « régler les messes » (KAN-114).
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
          <RightGuard rights={['edit_masses']}>
            <CreateMassDialog />
          </RightGuard>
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
