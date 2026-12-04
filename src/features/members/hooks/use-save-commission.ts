import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createCommission } from '../api/create-commission';
import { updateCommission } from '../api/update-commission';
import { memberKeys, rightsKeys } from '../keys';
import type { CommissionInput } from '../types';

// Ajout (sans `id`) ou renommage (avec `id`) d'une commission (KAN-114, admin).
// `networkMode: 'always'` : hors ligne, l'échec s'affiche tout de suite. Les
// commissions (colonnes du tableau des droits) et les fiches des membres (leurs
// commissions) sont rechargées ; le bouton tourne jusque-là.
export function useSaveCommission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: CommissionInput }) =>
      id === undefined ? createCommission(input) : updateCommission(id, input),
    networkMode: 'always',
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: rightsKeys.commissions() }),
        queryClient.invalidateQueries({ queryKey: memberKeys.all }),
      ]),
  });
}
