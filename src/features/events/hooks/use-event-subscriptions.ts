import { useQuery } from '@tanstack/react-query';

import { getEventSubscriptions } from '../api/get-event-subscriptions';
import { eventKeys } from '../keys';

// Liste des inscrits (KAN-119), relue à chaque ouverture : des membres
// s'inscrivent ou annulent pendant que l'écran est fermé.
export function useEventSubscriptions(uuid: string) {
  return useQuery({
    queryKey: eventKeys.subscriptions(uuid),
    queryFn: () => getEventSubscriptions(uuid),
    refetchOnMount: 'always',
    networkMode: 'always',
  });
}
