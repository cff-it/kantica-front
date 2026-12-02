import { useQuery } from '@tanstack/react-query';

import { getMassStructure } from '../api/get-mass-structure';
import { massKeys } from '../keys';

type UseMassStructureOptions = {
  // Relue à chaque montage (formulaire des réglages) : il ne lit ses valeurs
  // qu'au montage, et l'envoi est complet (une structure périmée retirerait
  // les éléments ajoutés ailleurs entre-temps).
  fresh?: boolean;
  // Lue seulement quand l'écran en a besoin : la boîte « Ajouter un élément »,
  // montée avec la composition, ne la lit qu'à son ouverture (revue de la PR).
  enabled?: boolean;
};

// Structure des messes (KAN-107).
export function useMassStructure({
  fresh = false,
  enabled = true,
}: UseMassStructureOptions = {}) {
  return useQuery({
    queryKey: massKeys.structure(),
    queryFn: getMassStructure,
    networkMode: 'always',
    enabled,
    refetchOnMount: fresh ? 'always' : true,
  });
}
