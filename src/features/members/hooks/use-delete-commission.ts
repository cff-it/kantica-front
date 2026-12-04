import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteCommission } from '../api/delete-commission';
import { memberKeys, rightsKeys } from '../keys';

// Suppression d'une commission (KAN-114, admin) : commissions et fiches des
// membres rechargées, même après un échec (commission déjà supprimée).
export function useDeleteCommission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCommission,
    networkMode: 'always',
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: rightsKeys.commissions() }),
        queryClient.invalidateQueries({ queryKey: memberKeys.all }),
      ]),
  });
}
