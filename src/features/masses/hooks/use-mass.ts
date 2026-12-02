import { useQuery } from '@tanstack/react-query';

import { getMass } from '../api/get-mass';
import { massKeys } from '../keys';

// Messe composée : lecture d'un membre et modification (KAN-105). Rechargée à
// chaque ouverture de l'écran et à chaque retour sur la fenêtre, même dans les
// 30 s du `staleTime` : le statut, qui décide du partage (fait sans requête,
// le partage natif d'iOS exigeant le geste lui-même), et la composition
// suivent un changement fait ailleurs (revue de la PR, comme le programme
// depuis KAN-11 et KAN-110).
export function useMass(uuid: string) {
  return useQuery({
    queryKey: massKeys.detail(uuid),
    queryFn: () => getMass(uuid),
    // Hors ligne, la requête part quand même : son échec affiche l'erreur et
    // « Réessayer » au lieu d'un chargement sans fin.
    networkMode: 'always',
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
  });
}
