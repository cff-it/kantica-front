import { useState } from 'react';

import type { MassesQuery, MassPeriod } from '../types';

// Onglet (« À venir » par défaut) et page de la liste des messes. Changer
// d'onglet ramène à la première page.
export function useMassesFilters() {
  const [period, setPeriod] = useState<MassPeriod>('upcoming');
  const [page, setPage] = useState(1);

  const changePeriod = (next: MassPeriod) => {
    setPeriod(next);
    setPage(1);
  };

  const query: MassesQuery = { period, page };

  return { period, query, setPeriod: changePeriod, setPage };
}
