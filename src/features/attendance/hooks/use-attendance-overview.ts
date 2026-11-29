import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getAttendanceOverview } from '../api/get-attendance-overview';
import { attendanceKeys } from '../keys';
import type { AttendanceOverviewQuery } from '../types';

export function useAttendanceOverview(params: AttendanceOverviewQuery) {
  return useQuery({
    queryKey: attendanceKeys.overview(params),
    queryFn: () => getAttendanceOverview(params),
    // Évite le clignotement des groupes lors d'un changement de filtre ou de
    // page.
    placeholderData: keepPreviousData,
    // Hors ligne, le mode par défaut met la requête en pause : l'écran
    // resterait sur « Chargement… » sans fin. Ici la requête part quand même,
    // et son échec affiche l'erreur et « Réessayer ».
    networkMode: 'always',
  });
}
