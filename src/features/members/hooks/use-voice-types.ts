import { useQuery } from '@tanstack/react-query';

import { getVoiceTypes } from '../api/get-voice-types';
import { memberKeys } from '../keys';

// Types de voix de chaque pupitre (KAN-116) : choix du type sur la fiche d'un
// membre et écran « Types de voix ». `networkMode: 'always'` : hors ligne,
// l'erreur et « Réessayer » s'affichent au lieu d'un chargement sans fin.
export function useVoiceTypes() {
  return useQuery({
    queryKey: memberKeys.voiceTypes(),
    queryFn: getVoiceTypes,
    networkMode: 'always',
  });
}
