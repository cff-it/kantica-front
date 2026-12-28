import { useQuery } from '@tanstack/react-query';

import { getEventChoices } from '../api/get-event-choices';
import { documentKeys } from '../keys';

// Chargés seulement quand la catégorie choisie est celle des événements.
export function useEventChoices(enabled: boolean) {
  return useQuery({
    queryKey: documentKeys.eventChoices(),
    queryFn: getEventChoices,
    enabled,
    networkMode: 'always',
  });
}
