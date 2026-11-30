import { useQuery } from '@tanstack/react-query';

import { getLiturgicalThemes } from '../api/get-liturgical-themes';
import { songKeys } from '../keys';

// Thèmes liturgiques (KAN-23) : pastilles de filtre du répertoire, choix des
// thèmes d'un cantique et écran « Thèmes ». `networkMode: 'always'` : hors
// ligne, la requête échoue au lieu d'attendre sans fin (comme `useSongs`).
export function useLiturgicalThemes() {
  return useQuery({
    queryKey: songKeys.themes(),
    queryFn: getLiturgicalThemes,
    networkMode: 'always',
  });
}
