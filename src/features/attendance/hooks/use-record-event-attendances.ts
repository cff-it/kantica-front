import { useMutation, useQueryClient } from '@tanstack/react-query';

import { eventKeys } from '@/features/events';
import { isNotFoundError } from '@/lib/api-errors';

import { recordEventAttendances } from '../api/record-event-attendances';
import { attendanceKeys } from '../keys';
import type { AttendanceInput } from '../schemas';

export function useRecordEventAttendances(uuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AttendanceInput) => recordEventAttendances(uuid, input),
    // Même raison que `useAssignMemberVoice` : l'échec doit s'afficher tout de
    // suite, même hors ligne.
    networkMode: 'always',
    // La réponse est la liste de saisie à jour : elle remplace celle du cache.
    // L'événement quitte « À saisir » (même à 0 présent), sa fiche et les
    // listes montrent la présence de chacun : elles sont rechargées, comme les
    // classements (KAN-3), calculés sur les présences, et l'historique de
    // présence (KAN-22).
    onSuccess: (attendance) => {
      queryClient.setQueryData(attendanceKeys.event(uuid), attendance);
      void queryClient.invalidateQueries({ queryKey: eventKeys.records() });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.rankings(),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.history(),
      });
    },
    // Un événement supprimé entre-temps (404) : les listes le proposent
    // encore, elles sont rechargées pour qu'il disparaisse.
    onError: (error) => {
      if (isNotFoundError(error)) {
        void queryClient.invalidateQueries({ queryKey: eventKeys.records() });
      }
    },
  });
}
