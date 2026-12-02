import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createLibretto } from '../api/create-libretto';
import { updateLibretto } from '../api/update-libretto';
import { songKeys } from '../keys';
import type { LibrettoInput } from '../types';

// Ajout (sans `id`) ou modification (avec `id`) d'un livret, par l'admin
// (KAN-96). `networkMode: 'always'` : hors ligne, l'échec s'affiche tout de
// suite. Le nom et la couleur d'un livret se lisent dans le répertoire et sur
// les fiches : `songKeys.all` est rechargé (les livrets sont dessous).
export function useSaveLibretto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: LibrettoInput }) =>
      id === undefined ? createLibretto(input) : updateLibretto({ id, input }),
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}
