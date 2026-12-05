import { useQuery } from '@tanstack/react-query';

import { getEventDues } from '../api/dues';
import { eventKeys } from '../keys';

// Tableau des cotisations (KAN-120), relu à chaque ouverture : des membres
// s'inscrivent, ajoutent des invités ou annulent pendant que l'écran est fermé.
export function useEventDues(uuid: string) {
  return useQuery({
    queryKey: eventKeys.dues(uuid),
    queryFn: () => getEventDues(uuid),
    refetchOnMount: 'always',
    networkMode: 'always',
  });
}
