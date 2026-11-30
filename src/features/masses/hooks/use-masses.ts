import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getMasses } from '../api/get-masses';
import { massKeys } from '../keys';
import type { MassesQuery } from '../types';

export function useMasses(params: MassesQuery) {
  return useQuery({
    queryKey: massKeys.list(params),
    queryFn: () => getMasses(params),
    // Évite le clignotement de la liste lors d'un changement d'onglet ou de
    // page.
    placeholderData: keepPreviousData,
    // Hors ligne, la requête part quand même : son échec affiche l'erreur et
    // « Réessayer » au lieu d'un chargement sans fin (comme le répertoire).
    networkMode: 'always',
  });
}
