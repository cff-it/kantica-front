import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { useDebounce } from '@/hooks/use-debounce';

import {
  NO_FILTERS,
  countFilters,
  pruneFilters,
  readSongFilterParams,
  toSongsQuery,
  writeSongFilterParams,
  type SongFilterLists,
  type SongFilters,
} from '../song-filters';

type SearchAndFilters = { search: string; filters: SongFilters };

// Recherche, filtres (KAN-102 : catégories, livret, messe chantée, avec
// partition, avec vidéo) et page du répertoire. La recherche est retardée.
// Chaque changement de recherche ou de filtre ramène à la première page, même
// quand il revient à des filtres déjà vus (« a » en page 3, effacée, puis « a »
// de nouveau). Même motif que `useMembersFilters`.
//
// `inUrl` : recherche et filtres lus et écrits dans l'adresse (répertoire :
// lien partageable ; un changement de filtre s'ajoute à l'historique, le
// retour arrière le défait ; la frappe remplace l'entrée courante). Ces
// navigations restent sur le même écran : la page ne remonte pas
// (`useScrollPositions`), la liste change à sa place. Sinon dans
// un état local (choix d'un chant d'une messe, dans une fenêtre). La page reste
// un état local : la corriger pendant le rendu (`usePageInRange`) ne doit pas
// naviguer.
//
// `lists` : catégories, livrets et messes chantées chargés. Un choix qui n'y
// est plus (supprimé entre-temps) est ignoré (`pruneFilters`).
export function useSongsFilters(
  lists: SongFilterLists,
  { inUrl = false }: { inUrl?: boolean } = {},
) {
  const [params, setParams] = useSearchParams();
  const [local, setLocal] = useState<SearchAndFilters>({
    search: '',
    filters: NO_FILTERS,
  });
  const current = inUrl ? readSongFilterParams(params) : local;
  const filters = pruneFilters(current.filters, lists);

  const update = (next: SearchAndFilters, replace: boolean) => {
    if (inUrl) {
      setParams(writeSongFilterParams(next.search, next.filters), { replace });
    } else {
      setLocal(next);
    }
  };

  const debouncedSearch = useDebounce(current.search.trim());
  const [page, setPage] = useState(1);

  // Recherche et filtres pour lesquels `page` a été choisie. Quand ils
  // changent, la page revient à 1 pendant le rendu (motif React « ajuster un
  // état quand une valeur change ») : ni effet, ni requête pour l'ancienne
  // page.
  const filterKey = JSON.stringify([filters, debouncedSearch]);
  const [pageFilterKey, setPageFilterKey] = useState(filterKey);

  if (pageFilterKey !== filterKey) {
    setPageFilterKey(filterKey);
    setPage(1);
  }

  // Dans le rendu où les filtres viennent de changer, `page` vaut encore
  // l'ancienne page : demander déjà la page 1 évite d'y créer une entrée de
  // cache pour l'ancienne page.
  const query = toSongsQuery(
    debouncedSearch,
    filters,
    pageFilterKey === filterKey ? page : 1,
  );
  const activeCount = countFilters(filters);

  return {
    search: current.search,
    filters,
    activeCount,
    query,
    filtered: Boolean(query.search) || activeCount > 0,
    setSearch: (search: string) => update({ search, filters }, true),
    setFilters: (next: SongFilters) =>
      update({ search: current.search, filters: next }, false),
    setPage,
  };
}
