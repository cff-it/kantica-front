import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { fetchMassReadings, getLiturgicalDay } from '../api/mass-readings';
import { massKeys } from '../keys';
import { getReadingsErrorMessage } from '../readings';
import { useMassPartDrafts } from './use-mass-part-drafts';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
  reloadAfterCompositionError,
} from './composition-mutation';

// « Récupérer les lectures du jour » (KAN-109) : dans la file de la
// composition (voir `composition-mutation.ts`), puisque la réponse est la messe
// composée. Toasts ici : ils s'affichent même si l'écran est quitté pendant
// l'envoi. Le programme public suit (référence et titre des lectures). Une
// saisie non enregistrée sur un élément de lecture (KAN-107) est remplacée,
// comme son texte enregistré : elle est oubliée avant que la réponse ne
// remonte les éditeurs.
export function useFetchMassReadings(massUuid: string) {
  const queryClient = useQueryClient();
  const drafts = useMassPartDrafts();

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: () => fetchMassReadings(massUuid),
    onSuccess: (mass) => {
      mass.parts
        .filter((part) => part.reading !== null)
        .forEach((part) => drafts.set(part.id, null));
      applyCompositionResponse(queryClient, massUuid, mass);
      void queryClient.invalidateQueries({
        queryKey: massKeys.publicProgram(massUuid),
      });
      toast.success('Lectures du jour récupérées.');
    },
    onError: (error) => {
      reloadAfterCompositionError(queryClient, massUuid);
      toast.error(getReadingsErrorMessage(error));
    },
  });
}

// Nom du jour selon l'AELF (KAN-109), proposé par « Nouvelle messe » : lu pour
// une date complète seulement. Un échec (AELF muette) ne fait rien : le nom
// reste à saisir. Un nom est gardé 24 h ; une réponse sans nom (jour publié
// trop tôt par l'AELF) est redemandée à la prochaine ouverture (revue de la PR).
export function useLiturgicalDay(date: string, isSundayMass: boolean) {
  return useQuery({
    queryKey: massKeys.liturgicalDay(date, isSundayMass),
    queryFn: () => getLiturgicalDay(date, isSundayMass),
    enabled: /^\d{4}-\d{2}-\d{2}$/.test(date),
    staleTime: (query) => (query.state.data?.name ? 24 * 60 * 60 * 1000 : 0),
    retry: false,
  });
}
