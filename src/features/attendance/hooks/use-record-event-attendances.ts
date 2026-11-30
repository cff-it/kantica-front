import { useMutation, useQueryClient } from '@tanstack/react-query';

import { isNotFoundError } from '@/lib/api-errors';

import { recordEventAttendances } from '../api/record-event-attendances';
import { attendanceKeys } from '../keys';

export function useRecordEventAttendances(eventId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (presentMemberIds: number[]) =>
      recordEventAttendances(eventId, presentMemberIds),
    // Même raison que `useAssignMemberVoice` : l'échec doit s'afficher tout de
    // suite, même hors ligne.
    networkMode: 'always',
    // La réponse est la liste de saisie à jour : elle remplace celle du cache.
    // L'événement passe en « Déjà saisis » (même à 0 présent) et son décompte
    // change : l'écran de choix est rechargé à sa prochaine ouverture, comme
    // les classements (KAN-3), calculés sur les présences.
    onSuccess: (attendance) => {
      queryClient.setQueryData(attendanceKeys.event(eventId), attendance);
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.overviews(),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.rankings(),
      });
      // L'historique de présence (KAN-22) suit aussi la saisie.
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.history(),
      });
    },
    // Un événement supprimé entre-temps (404) : l'écran de choix le propose
    // encore, il est donc rechargé pour qu'il disparaisse.
    onError: (error) => {
      if (isNotFoundError(error)) {
        void queryClient.invalidateQueries({
          queryKey: attendanceKeys.overviews(),
        });
      }
    },
  });
}
