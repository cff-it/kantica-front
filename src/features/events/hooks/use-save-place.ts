import { useMutation, useQueryClient } from '@tanstack/react-query';

import { savePlace } from '../api/places';
import { eventKeys } from '../keys';
import type { Place } from '../types';

// Lieux rangés par nom, comme le back (sans casse ni accents).
function sortByName(places: Place[]): Place[] {
  return [...places].sort((a, b) =>
    a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }),
  );
}

// Ajout (sans `id`) ou modification (avec) d'un lieu (KAN-117). Le lieu
// enregistré entre aussitôt dans la liste du cache : le formulaire d'un
// événement le choisit dans sa liste sans attendre le rechargement. La liste
// est ensuite rechargée, et les fiches, qui montrent le lieu, après une
// modification.
export function useSavePlace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: savePlace,
    networkMode: 'always',
    onSuccess: (place) => {
      queryClient.setQueryData<Place[]>(eventKeys.places(), (places) =>
        places
          ? sortByName([
              ...places.filter((item) => item.id !== place.id),
              {
                ...place,
                events_count:
                  places.find((item) => item.id === place.id)?.events_count ??
                  place.events_count ??
                  0,
              },
            ])
          : places,
      );
    },
    onSettled: (_data, _error, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: eventKeys.places() }),
        id === undefined
          ? undefined
          : queryClient.invalidateQueries({ queryKey: eventKeys.records() }),
      ]),
  });
}
