import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteLibretto } from '../api/delete-libretto';
import { songKeys } from '../keys';

// Suppression d'un livret par l'admin (KAN-96, décision du cadrage) : les
// livrets et le répertoire sont rechargés, les chants ayant perdu leur page.
// `networkMode: 'always'`, comme l'enregistrement.
export function useDeleteLibretto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteLibretto,
    networkMode: 'always',
    onSettled: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}
