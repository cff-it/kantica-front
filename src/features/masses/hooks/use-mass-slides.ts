import { useQuery } from '@tanstack/react-query';

import { getMassSlides } from '../api/mass-slides';
import { massKeys } from '../keys';

// Diapositives enregistrées d'une messe (KAN-124) : la lecture les génère la
// première fois, puis les accorde à la messe. Rechargées à chaque ouverture de
// l'écran, même dans les 30 s du `staleTime` : une messe changée ailleurs y est
// reprise.
export function useMassSlides(massUuid: string) {
  return useQuery({
    queryKey: massKeys.slides(massUuid),
    queryFn: () => getMassSlides(massUuid),
    // Hors ligne, la requête part quand même : son échec affiche l'erreur et
    // « Réessayer » au lieu d'un chargement sans fin.
    networkMode: 'always',
    refetchOnMount: 'always',
  });
}
