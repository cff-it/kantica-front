import { useMutation } from '@tanstack/react-query';

import { cancelDuesPayment } from '../api/dues';
import { useDuesPaymentCache } from './use-dues-payment-cache';

// « Annuler le paiement » (KAN-120) : il reste dans l'historique, barré.
export function useCancelDuesPayment() {
  const cache = useDuesPaymentCache();

  return useMutation({
    mutationFn: cancelDuesPayment,
    networkMode: 'always',
    ...cache,
  });
}
