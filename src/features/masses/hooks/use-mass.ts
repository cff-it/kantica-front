import { useQuery } from '@tanstack/react-query';

import { getMass } from '../api/get-mass';
import { massKeys } from '../keys';

export function useMass(id: number) {
  return useQuery({
    queryKey: massKeys.detail(id),
    queryFn: () => getMass(id),
    // Hors ligne, la requête part quand même : son échec affiche l'erreur et
    // « Réessayer » au lieu d'un chargement sans fin.
    networkMode: 'always',
  });
}
