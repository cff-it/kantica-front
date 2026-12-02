import { useQuery } from '@tanstack/react-query';

import { getPreferences } from '../api/get-preferences';
import { preferenceKeys } from '../keys';

// Préférences du compte connecté (KAN-103) : liste du répertoire, thème, taille
// du texte des paroles. `networkMode: 'always'` : hors ligne, l'échec s'affiche
// au lieu d'un chargement sans fin.
export function usePreferences() {
  return useQuery({
    queryKey: preferenceKeys.all,
    queryFn: getPreferences,
    networkMode: 'always',
  });
}
