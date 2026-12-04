import { useMutation } from '@tanstack/react-query';

import { requestPasswordReset } from '../api/forgot-password';

// Demande du lien (KAN-85). En `networkMode: 'always'`, comme la connexion :
// hors ligne, l'échec s'affiche tout de suite au lieu d'un bouton qui tourne.
export function useForgotPassword() {
  return useMutation({
    mutationFn: requestPasswordReset,
    networkMode: 'always',
  });
}
