import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getEventsToRecord } from '../api/get-events-to-record';
import { eventKeys } from '../keys';

// Onglet « À saisir » (droit « saisir les présences »), filtré par type ;
// `enabled` est faux sur les autres onglets.
export function useEventsToRecord(type: number | undefined, enabled = true) {
  return useQuery({
    queryKey: eventKeys.toRecord(type),
    queryFn: () => getEventsToRecord(type),
    enabled,
    placeholderData: keepPreviousData,
    networkMode: 'always',
  });
}
