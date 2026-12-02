import { useQuery } from '@tanstack/react-query';

import {
  getLegacyMassLink,
  getPublicMass,
  getPublicMassLyrics,
} from '../api/get-public-mass';
import { massKeys } from '../keys';

// Programme lu sans connexion (KAN-11, par l'UUID de la messe depuis KAN-105) :
// hors ligne, la requête part quand même, pour que son échec s'affiche au lieu
// d'un chargement sans fin. Un 404 (UUID inconnu, brouillon) n'est pas
// redemandé : il ne changerait pas d'ici là.
export function usePublicMass(uuid: string) {
  return useQuery({
    queryKey: massKeys.publicProgram(uuid),
    queryFn: () => getPublicMass(uuid),
    networkMode: 'always',
  });
}

export function usePublicMassLyrics(uuid: string, partId: number) {
  return useQuery({
    queryKey: massKeys.publicLyrics(uuid, partId),
    queryFn: () => getPublicMassLyrics(uuid, partId),
    networkMode: 'always',
  });
}

// Ancien lien de partage (KAN-11) : l'UUID de sa messe (KAN-105).
export function useLegacyMassLink(token: string) {
  return useQuery({
    queryKey: massKeys.legacyLink(token),
    queryFn: () => getLegacyMassLink(token),
    networkMode: 'always',
  });
}
