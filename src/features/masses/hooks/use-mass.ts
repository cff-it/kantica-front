import { useQuery } from '@tanstack/react-query';

import { getMass } from '../api/get-mass';
import { massKeys } from '../keys';

export function useMass(uuid: string) {
  return useQuery({
    queryKey: massKeys.detail(uuid),
    queryFn: () => getMass(uuid),
    // Hors ligne, la requête part quand même : son échec affiche l'erreur et
    // « Réessayer » au lieu d'un chargement sans fin.
    networkMode: 'always',
  });
}
