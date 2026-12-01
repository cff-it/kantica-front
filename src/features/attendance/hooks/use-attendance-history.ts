import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';

import { getAttendanceHistory } from '../api/get-attendance-history';
import { attendanceKeys } from '../keys';
import type { AttendanceHistoryPage } from '../types';
import { sortHistoryByMostRecent, uniqueById } from '../utils';

// Les pages chargées en une seule liste, sans doublon et triée comme le back,
// avec le `meta` de la première page (résumé et total, les mêmes sur chaque
// page).
function selectHistory(data: InfiniteData<AttendanceHistoryPage, number>) {
  return {
    items: sortHistoryByMostRecent(
      uniqueById(data.pages.flatMap((page) => page.data)),
    ),
    meta: data.pages[0]?.meta,
  };
}

// Historique de présence (KAN-22), chargé page par page au défilement : chaque
// page suivante s'ajoute à la liste. `select` (mémorisé par TanStack Query
// tant que les pages ne changent pas) aplatit, dédoublonne et trie les lignes :
// la page n'a plus qu'à les afficher (revue de la PR).
export function useAttendanceHistory() {
  return useInfiniteQuery({
    queryKey: attendanceKeys.history(),
    queryFn: ({ pageParam }) => getAttendanceHistory(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.meta.current_page < lastPage.meta.last_page
        ? lastPage.meta.current_page + 1
        : undefined,
    select: selectHistory,
    // Même raison que les autres listes : hors ligne, l'erreur et « Réessayer »
    // s'affichent au lieu d'un chargement sans fin.
    networkMode: 'always',
  });
}
