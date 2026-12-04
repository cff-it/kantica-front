import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authKeys } from '@/features/auth';

import { assignMemberVoice } from '../api/assign-member-voice';
import { memberKeys } from '../keys';
import type { AssignMemberVoiceVariables } from '../types';

export function useAssignMemberVoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ uuid, voice, type }: AssignMemberVoiceVariables) =>
      assignMemberVoice(uuid, voice, type),
    // Même raison que `useValidateMember` : l'échec doit s'afficher tout de
    // suite, même hors ligne.
    networkMode: 'always',
    // Fiche, liste (badge et effectifs par pupitre), types de voix (nombre de
    // membres de chacun, sous `memberKeys.all`) et utilisateur courant (un
    // admin peut changer son propre pupitre : la carte de la barre latérale le
    // lit) rechargés avant de rendre la main.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: memberKeys.all }),
        queryClient.invalidateQueries({ queryKey: authKeys.me() }),
      ]),
  });
}
