import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getExternals } from '../api/get-externals';
import { memberKeys } from '../keys';
import type { ExternalsQuery } from '../types';

// Liste des externes (KAN-115). `networkMode: 'always'` : hors ligne, l'erreur
// et « Réessayer » s'affichent au lieu d'un chargement sans fin.
export function useExternals(params: ExternalsQuery = {}) {
  return useQuery({
    queryKey: memberKeys.externals(params),
    queryFn: () => getExternals(params),
    networkMode: 'always',
    // Évite le clignotement de la liste lors d'un changement de page.
    placeholderData: keepPreviousData,
  });
}
