import { useState } from 'react';

import { useDebounce } from '@/hooks/use-debounce';

import type { SongCategory, SongsQuery } from '../types';

// Recherche, catégorie (KAN-95) et page du répertoire : la recherche est
// retardée, et chaque changement de recherche ou de catégorie ramène à la
// première page, même quand il revient à des filtres déjà vus (« a » en page 3,
// effacée, puis « a » de nouveau ; Noël en page 2, puis Avent, puis Noël). Même
// motif que `useMembersFilters`.
//
// `categories` : les catégories chargées. Une catégorie choisie qui n'y est
// plus (supprimée entre-temps, ici ou par un autre admin) est retirée du filtre
// pendant le rendu : sinon la liste resterait filtrée sur un identifiant
// inconnu, sans pastille active pour en sortir (revue de la PR).
export function useSongsFilters(categories?: SongCategory[]) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<number | undefined>(undefined);

  if (
    category !== undefined &&
    categories !== undefined &&
    !categories.some(({ id }) => id === category)
  ) {
    setCategory(undefined);
  }
  const debouncedSearch = useDebounce(search.trim());
  const [page, setPage] = useState(1);

  // Filtres pour lesquels `page` a été choisie (la catégorie, un nombre, vient
  // avant « | » : la clé est sans ambiguïté). Quand ils changent, la page
  // revient à 1 pendant le rendu (motif React « ajuster un état quand une
  // valeur change ») : ni effet, ni requête pour l'ancienne page.
  const filterKey = `${category ?? ''}|${debouncedSearch}`;
  const [pageFilterKey, setPageFilterKey] = useState(filterKey);

  if (pageFilterKey !== filterKey) {
    setPageFilterKey(filterKey);
    setPage(1);
  }

  // Dans le rendu où les filtres viennent de changer, `page` vaut encore
  // l'ancienne page : React ne rejoue le composant qu'après la fin de ce rendu,
  // et `useSongs` est appelé entre-temps avec cette requête. Demander déjà la
  // page 1 évite d'y créer une entrée de cache pour l'ancienne page.
  const query: SongsQuery = {
    search: debouncedSearch || undefined,
    category,
    page: pageFilterKey === filterKey ? page : 1,
  };

  return {
    search,
    category,
    query,
    filtered: Boolean(query.search || category),
    setSearch,
    setCategory,
    setPage,
  };
}
