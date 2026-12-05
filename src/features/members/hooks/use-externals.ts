import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getExternals } from '../api/get-externals';
import { memberKeys } from '../keys';
import type { ExternalsQuery } from '../types';

// Liste des externes (KAN-115). `networkMode: 'always'` : hors ligne, l'erreur
// et « Réessayer » s'affichent au lieu d'un chargement sans fin. `enabled` faux
// : aucune requête (recherche de la saisie des présences encore vide, KAN-121).
export function useExternals(
  params: ExternalsQuery = {},
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: memberKeys.externals(params),
    queryFn: () => getExternals(params),
    networkMode: 'always',
    enabled,
    // Évite le clignotement de la liste lors d'un changement de page.
    placeholderData: keepPreviousData,
  });
}
