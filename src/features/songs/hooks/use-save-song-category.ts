import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createSongCategory } from '../api/create-song-category';
import { updateSongCategory } from '../api/update-song-category';
import type { SongCategoryInput } from '../types';

// Ajout (sans `id`) ou modification (avec `id`) d'une catégorie, par l'admin
// (KAN-95). `networkMode: 'always'` : hors ligne, l'échec s'affiche tout de
// suite au lieu d'un bouton qui tourne sans fin.
export function useSaveSongCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: SongCategoryInput }) =>
      id === undefined
        ? createSongCategory(input)
        : updateSongCategory({ id, input }),
    networkMode: 'always',
    // Une catégorie se lit partout où un chant s'affiche, jusque dans la
    // composition et le programme des messes (dont `features/songs` ne connaît
    // pas les clés) : tout le cache est marqué périmé. Seules les requêtes
    // affichées repartent aussitôt ; les autres se rechargent à leur prochaine
    // lecture (revue de la PR).
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
