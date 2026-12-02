import { useState } from 'react';

import { useDebounce } from '@/hooks/use-debounce';

import type {
  Libretto,
  MassSetting,
  SongCategory,
  SongsQuery,
} from '../types';

// Recherche, catégorie (KAN-95), livret (KAN-96), messe chantée (KAN-99) et page
// du répertoire : la
// recherche est retardée, et chaque changement de recherche, de catégorie ou de
// livret ramène à la première page, même quand il revient à des filtres déjà
// vus (« a » en page 3, effacée, puis « a » de nouveau ; Noël en page 2, puis
// Avent, puis Noël). Même motif que `useMembersFilters`.
//
// `categories` et `libretti` : ceux qui sont chargés. Un choix qui n'y est
// plus (supprimé entre-temps, ici ou par un autre admin) est retiré du filtre
// pendant le rendu : sinon la liste resterait filtrée sur un identifiant
// inconnu, sans choix actif pour en sortir (revue de la PR de KAN-95).
export function useSongsFilters(
  categories?: SongCategory[],
  libretti?: Libretto[],
  massSettings?: MassSetting[],
) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<number | undefined>(undefined);
  const [libretto, setLibretto] = useState<number | undefined>(undefined);
  const [massSetting, setMassSetting] = useState<number | undefined>(undefined);

  if (
    category !== undefined &&
    categories !== undefined &&
    !categories.some(({ id }) => id === category)
  ) {
    setCategory(undefined);
  }

  if (
    libretto !== undefined &&
    libretti !== undefined &&
    !libretti.some(({ id }) => id === libretto)
  ) {
    setLibretto(undefined);
  }

  if (
    massSetting !== undefined &&
    massSettings !== undefined &&
    !massSettings.some(({ id }) => id === massSetting)
  ) {
    setMassSetting(undefined);
  }
  const debouncedSearch = useDebounce(search.trim());
  const [page, setPage] = useState(1);

  // Filtres pour lesquels `page` a été choisie (la catégorie et le livret, des
  // nombres, viennent avant « | » : la clé est sans ambiguïté). Quand ils
  // changent, la page revient à 1 pendant le rendu (motif React « ajuster un
  // état quand une valeur change ») : ni effet, ni requête pour l'ancienne
  // page.
  const filterKey = `${category ?? ''}-${libretto ?? ''}-${massSetting ?? ''}|${debouncedSearch}`;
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
    libretto,
    mass_setting: massSetting,
    page: pageFilterKey === filterKey ? page : 1,
  };

  return {
    search,
    category,
    libretto,
    massSetting,
    query,
    filtered: Boolean(query.search || category || libretto || massSetting),
    setSearch,
    setCategory,
    setLibretto,
    setMassSetting,
    setPage,
  };
}
