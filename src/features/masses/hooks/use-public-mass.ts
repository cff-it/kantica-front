import { useQuery } from '@tanstack/react-query';

import { getPublicMass, getPublicMassLyrics } from '../api/get-public-mass';
import { massKeys } from '../keys';

// Programme public (KAN-11) : hors ligne, la requête part quand même, pour que
// son échec s'affiche au lieu d'un chargement sans fin.
export function usePublicMass(token: string) {
  return useQuery({
    queryKey: massKeys.publicProgram(token),
    queryFn: () => getPublicMass(token),
    networkMode: 'always',
  });
}

export function usePublicMassLyrics(token: string, partId: number) {
  return useQuery({
    queryKey: massKeys.publicLyrics(token, partId),
    queryFn: () => getPublicMassLyrics(token, partId),
    networkMode: 'always',
  });
}
