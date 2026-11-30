import { useInfiniteQuery } from '@tanstack/react-query';

import { getAttendanceHistory } from '../api/get-attendance-history';
import { attendanceKeys } from '../keys';

// Historique de présence (KAN-22), chargé page par page au défilement : chaque
// page suivante s'ajoute à la liste.
export function useAttendanceHistory() {
  return useInfiniteQuery({
    queryKey: attendanceKeys.history(),
    queryFn: ({ pageParam }) => getAttendanceHistory(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.meta.current_page < lastPage.meta.last_page
        ? lastPage.meta.current_page + 1
        : undefined,
    // Même raison que les autres listes : hors ligne, l'erreur et « Réessayer »
    // s'affichent au lieu d'un chargement sans fin.
    networkMode: 'always',
  });
}
