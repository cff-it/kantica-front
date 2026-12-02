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

// Libellés des éléments « Dimanche seulement » de la structure (KAN-106), pour
// la phrase sous « Messe dominicale » de « Nouvelle messe ». Simple lecture,
// faite à l'ouverture de la fenêtre (`enabled`) : la liste des messes, où elle
// est montée, ne la demande pas (comme « Ajouter un élément », revue de
// KAN-107).
export function useSundayOnlyLabels({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: massKeys.structure(),
    queryFn: getMassStructure,
    networkMode: 'always',
    enabled,
    select: (structure) =>
      structure
        .filter((element) => element.sunday_only)
        .map((element) => element.label),
  });
}
