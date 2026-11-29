import { useQuery } from '@tanstack/react-query';

import { getEventAttendances } from '../api/get-event-attendances';
import { attendanceKeys } from '../keys';

// Liste de saisie d'un événement. Le PUT remplace toute la liste des présents :
// les cases ne doivent donc être lues qu'une fois, sur une réponse fraîche.
// Rien n'est gardé en cache d'une visite à l'autre et rien n'est rechargé
// pendant la saisie, sinon on enregistrerait une liste périmée et on effacerait
// un pointage fait entre-temps (pointage du membre lui-même, autre saisie).
export function useEventAttendances(eventId: number) {
  return useQuery({
    queryKey: attendanceKeys.event(eventId),
    queryFn: () => getEventAttendances(eventId),
    gcTime: 0,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    // Hors ligne, le mode par défaut met la requête en pause : l'écran resterait
    // sur « Chargement » sans fin. Ici elle échoue et « Réessayer » s'affiche.
    networkMode: 'always',
  });
}
