import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createSongCategory } from '../api/create-song-category';
import { updateSongCategory } from '../api/update-song-category';
import { songKeys } from '../keys';
import type { SongCategoryInput } from '../types';

// Ajout (sans `id`) ou modification (avec `id`) d'une catégorie, par l'admin
// (KAN-95). `networkMode: 'always'` : hors ligne, l'échec s'affiche tout de
// suite au lieu d'un bouton qui tourne sans fin. Les catégories et le
// répertoire (pastilles des chants) sont rechargés.
export function useSaveSongCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: SongCategoryInput }) =>
      id === undefined
        ? createSongCategory(input)
        : updateSongCategory({ id, input }),
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}
