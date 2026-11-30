import { useQuery } from '@tanstack/react-query';

import { getAttendanceRanking } from '../api/get-attendance-ranking';
import { attendanceKeys } from '../keys';

export function useAttendanceRanking() {
  return useQuery({
    queryKey: attendanceKeys.ranking('attendance'),
    queryFn: getAttendanceRanking,
    // Hors ligne, le mode par défaut met la requête en pause : l'écran
    // resterait sur « Chargement… » sans fin. Ici la requête part quand même,
    // et son échec affiche l'erreur et « Réessayer ».
    networkMode: 'always',
  });
}
