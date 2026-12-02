import { useQuery } from '@tanstack/react-query';

import { getSectionLabels } from '../api/get-section-labels';
import { songKeys } from '../keys';

// Suggestions du champ « Libellé » d'une strophe « autre » (KAN-97). Sous
// `songKeys.all` : un chant enregistré les recharge. Sans elles (chargement,
// erreur), le champ reste une saisie libre : aucun message à afficher.
export function useSectionLabels() {
  return useQuery({
    queryKey: songKeys.sectionLabels(),
    queryFn: getSectionLabels,
    networkMode: 'always',
  });
}
