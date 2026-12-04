import { useState } from 'react';

import { useDebounce } from '@/hooks/use-debounce';
import type { ExternalType } from '@/types';

import type { ExternalsQuery } from '../types';

// Recherche, type et page de la liste des externes (KAN-115), comme la liste
// des membres (`useMembersFilters`) : la recherche est retardée, et chaque
// changement de recherche ou de type ramène à la première page, même quand il
// revient à des filtres déjà vus.
export function useExternalsFilters() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<ExternalType | undefined>(undefined);
  const debouncedSearch = useDebounce(search.trim());
  const [page, setPage] = useState(1);
  // Filtres pour lesquels `page` a été choisie (un type ne contient jamais
  // « | »). Quand ils changent, la page revient à 1 pendant le rendu (motif
  // React « ajuster un état quand une valeur change ») : ni effet, ni requête
  // pour l'ancienne page.
  const filterKey = `${debouncedSearch}|${type ?? ''}`;
  const [pageFilterKey, setPageFilterKey] = useState(filterKey);

  if (pageFilterKey !== filterKey) {
    setPageFilterKey(filterKey);
    setPage(1);
  }

  // Dans le rendu où les filtres viennent de changer, `page` vaut encore
  // l'ancienne page : la requête demande déjà la page 1.
  const query: ExternalsQuery = {
    search: debouncedSearch || undefined,
    type,
    page: pageFilterKey === filterKey ? page : 1,
  };

  return {
    search,
    type,
    query,
    filtered: Boolean(query.search || type),
    setSearch,
    setType,
    setPage,
  };
}
