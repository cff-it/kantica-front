import { useQuery } from '@tanstack/react-query';

import { getSongCategories } from '../api/get-song-categories';
import { songKeys } from '../keys';

// Catégories de chants (KAN-95) : pastilles de filtre du répertoire, choix des
// catégories d'un chant et écran « Catégories ». `networkMode: 'always'` : hors
// ligne, la requête échoue au lieu d'attendre sans fin (comme `useSongs`).
export function useSongCategories() {
  return useQuery({
    queryKey: songKeys.categories(),
    queryFn: getSongCategories,
    networkMode: 'always',
  });
}
