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
    // Rechargé à chaque ouverture de l'écran et à chaque retour sur la fenêtre,
    // même dans les 30 s du `staleTime` : le statut et le jeton du lien
    // (`share_token`), partagé sans requête, suivent un changement fait ailleurs
    // (revues des PR de KAN-11 et de KAN-110).
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
  });
}
