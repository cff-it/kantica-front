import { useQueryClient } from '@tanstack/react-query';

import { eventKeys } from '../keys';
import type { EventDuesResponse } from '../types';

// Rechargements d'une écriture sur les paiements (KAN-120), partagés par
// l'enregistrement et l'annulation : le tableau renvoyé remplace celui du
// cache ; la fiche (« Supprimer » disparaît dès un paiement, situation de qui
// se paie à lui-même) et « Mes cotisations » sont relues. Une erreur fait
// relire le tableau : une personne a pu annuler son inscription ou payer
// entre-temps.
export function useDuesPaymentCache() {
  const queryClient = useQueryClient();

  return {
    onSuccess: (dues: EventDuesResponse, { uuid }: { uuid: string }) => {
      queryClient.setQueryData(eventKeys.dues(uuid), dues);
    },
    onSettled: (
      _dues: EventDuesResponse | undefined,
      error: Error | null,
      { uuid }: { uuid: string },
    ) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: eventKeys.detail(uuid) }),
        queryClient.invalidateQueries({ queryKey: eventKeys.myDues() }),
        error
          ? queryClient.invalidateQueries({ queryKey: eventKeys.dues(uuid) })
          : null,
      ]),
  };
}
