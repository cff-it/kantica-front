import { useQuery } from '@tanstack/react-query';

import { getMassSettings } from '../api/get-mass-settings';
import { songKeys } from '../keys';

// Messes chantées (KAN-99) : écran « Messes chantées », formulaire d'un chant
// et filtre du répertoire. `networkMode: 'always'` : hors ligne, la requête
// échoue au lieu d'attendre sans fin.
export function useMassSettings() {
  return useQuery({
    queryKey: songKeys.massSettings(),
    queryFn: getMassSettings,
    networkMode: 'always',
  });
}
