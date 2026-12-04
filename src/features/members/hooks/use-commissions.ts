import { useQuery } from '@tanstack/react-query';

import { getCommissions } from '../api/get-commissions';
import { rightsKeys } from '../keys';

// Commissions (KAN-114, « Commissions et droits »). `networkMode: 'always'` :
// hors ligne, l'erreur et « Réessayer » s'affichent au lieu d'un chargement
// sans fin.
export function useCommissions() {
  return useQuery({
    queryKey: rightsKeys.commissions(),
    queryFn: getCommissions,
    networkMode: 'always',
  });
}
