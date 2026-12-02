import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteSongCategory } from '../api/delete-song-category';

// Suppression d'une catégorie par l'admin (KAN-95, décision du cadrage) : les
// catégories et le répertoire sont rechargés, les chants l'ayant perdue.
// `networkMode: 'always'`, comme l'enregistrement.
export function useDeleteSongCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSongCategory,
    networkMode: 'always',
    // Comme l'enregistrement : tout ce qui montre la catégorie (messes
    // comprises) est marqué périmé (revue de la PR).
    onSettled: () => queryClient.invalidateQueries(),
  });
}
