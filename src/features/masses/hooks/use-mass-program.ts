import { useQuery } from '@tanstack/react-query';

import { getMassProgram } from '../api/get-mass-program';
import { massKeys } from '../keys';

export function useMassProgram(id: number) {
  return useQuery({
    queryKey: massKeys.program(id),
    queryFn: () => getMassProgram(id),
    // Hors ligne, la requête part quand même : son échec affiche l'erreur et
    // « Réessayer » au lieu d'un chargement sans fin.
    networkMode: 'always',
  });
}
