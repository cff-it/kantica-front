import { useQuery } from '@tanstack/react-query';

import { getAnimationRanking } from '../api/get-animation-ranking';
import { attendanceKeys } from '../keys';

export function useAnimationRanking() {
  return useQuery({
    queryKey: attendanceKeys.ranking('animation'),
    queryFn: getAnimationRanking,
    // Même raison que `useAttendanceRanking` : hors ligne, l'erreur et
    // « Réessayer » s'affichent au lieu d'un chargement sans fin.
    networkMode: 'always',
  });
}
