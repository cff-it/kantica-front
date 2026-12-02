import { useQuery } from '@tanstack/react-query';

import { getLibretti } from '../api/get-libretti';
import { songKeys } from '../keys';

// Livrets (KAN-96) : écran « Livrets », formulaire d'un chant et choix d'un
// livret au-dessus du répertoire. `networkMode: 'always'` : hors ligne, la
// requête échoue au lieu d'attendre sans fin (comme `useSongs`).
export function useLibretti() {
  return useQuery({
    queryKey: songKeys.libretti(),
    queryFn: getLibretti,
    networkMode: 'always',
  });
}
