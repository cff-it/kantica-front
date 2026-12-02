import { useQuery } from '@tanstack/react-query';

import { getMassStructure } from '../api/get-mass-structure';
import { massKeys } from '../keys';

// Structure des messes (KAN-107). Relue à chaque ouverture de l'écran : le
// formulaire ne lit ses valeurs qu'au montage, et l'envoi est complet (une
// structure périmée retirerait les éléments ajoutés ailleurs entre-temps).
export function useMassStructure() {
  return useQuery({
    queryKey: massKeys.structure(),
    queryFn: getMassStructure,
    networkMode: 'always',
    refetchOnMount: 'always',
  });
}
