import { useMutation } from '@tanstack/react-query';

import { recordDuesPayment } from '../api/dues';
import { useDuesPaymentCache } from './use-dues-payment-cache';

// « Enregistrer un paiement » (KAN-120).
export function useRecordDuesPayment() {
  const cache = useDuesPaymentCache();

  return useMutation({
    mutationFn: recordDuesPayment,
    networkMode: 'always',
    ...cache,
  });
}
