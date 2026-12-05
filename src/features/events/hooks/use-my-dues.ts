import { useQuery } from '@tanstack/react-query';

import { getMyDues } from '../api/dues';
import { eventKeys } from '../keys';

// « Mes cotisations » (KAN-120), relues à chaque ouverture : un paiement est
// enregistré par le bureau, sans que le membre ait rien fait dans l'écran.
export function useMyDues() {
  return useQuery({
    queryKey: eventKeys.myDues(),
    queryFn: getMyDues,
    refetchOnMount: 'always',
    networkMode: 'always',
  });
}
