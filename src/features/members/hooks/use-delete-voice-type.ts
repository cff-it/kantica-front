import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteVoiceType } from '../api/delete-voice-type';
import { memberKeys } from '../keys';

// Suppression d'un type de voix (KAN-116, admin) : types, fiches et liste des
// membres rechargés, même après un échec (type déjà supprimé).
export function useDeleteVoiceType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteVoiceType,
    networkMode: 'always',
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: memberKeys.all }),
  });
}
