import { useQuery } from '@tanstack/react-query';

import { getEvent } from '../api/get-event';
import { eventKeys } from '../keys';

// Fiche d'un événement (KAN-118), rechargée à chaque ouverture : statut,
// présence du membre et droits (`can`) suivent un changement fait ailleurs
// (saisie des présences, annulation par un autre compte).
export function useEvent(uuid: string) {
  return useQuery({
    queryKey: eventKeys.detail(uuid),
    queryFn: () => getEvent(uuid),
    refetchOnMount: 'always',
    networkMode: 'always',
  });
}
