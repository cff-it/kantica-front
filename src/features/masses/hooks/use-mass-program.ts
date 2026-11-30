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
    // Rechargé à chaque ouverture de l'écran et au retour sur la fenêtre : le
    // jeton du lien (`share_token`), partagé sans requête, n'est jamais celui
    // d'un partage arrêté entre-temps ailleurs (revue de la PR de KAN-11).
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
}
