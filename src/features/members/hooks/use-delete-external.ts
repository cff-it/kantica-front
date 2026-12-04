import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteExternal } from '../api/delete-external';
import { memberKeys } from '../keys';

// Suppression d'un externe (KAN-115) : liste des externes et fiches des
// membres rechargées, même après un échec (externe déjà supprimé).
export function useDeleteExternal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteExternal,
    networkMode: 'always',
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: memberKeys.all }),
  });
}
