import { useQuery } from '@tanstack/react-query';

import { getDocuments } from '../api/get-documents';
import { documentKeys } from '../keys';

// `networkMode: 'always'` : hors ligne, l'échec affiche l'erreur et
// « Réessayer » au lieu d'un chargement sans fin.
export function useDocuments() {
  return useQuery({
    queryKey: documentKeys.list(),
    queryFn: () => getDocuments(),
    networkMode: 'always',
  });
}

// Documents d'un événement, pour sa fiche.
export function useEventDocuments(eventUuid: string) {
  return useQuery({
    queryKey: documentKeys.ofEvent(eventUuid),
    queryFn: () => getDocuments(eventUuid),
    networkMode: 'always',
  });
}
