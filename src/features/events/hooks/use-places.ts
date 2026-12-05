import { useQuery } from '@tanstack/react-query';

import { getPlaces } from '../api/places';
import { eventKeys } from '../keys';

// Lieux (KAN-117), par nom : formulaire d'un événement et réglages.
export function usePlaces() {
  return useQuery({
    queryKey: eventKeys.places(),
    queryFn: getPlaces,
    networkMode: 'always',
  });
}
