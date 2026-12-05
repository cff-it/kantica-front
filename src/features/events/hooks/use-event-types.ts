import { useQuery } from '@tanstack/react-query';

import { getEventTypes } from '../api/event-types';
import { eventKeys } from '../keys';

// Types d'événements (KAN-117), masqués compris, dans l'ordre de la chorale :
// filtre de la liste, formulaire d'un événement et réglages.
export function useEventTypes() {
  return useQuery({
    queryKey: eventKeys.types(),
    queryFn: getEventTypes,
    networkMode: 'always',
  });
}
