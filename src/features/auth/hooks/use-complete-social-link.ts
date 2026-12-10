import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { completeSocialLink } from '../api/complete-social-link';
import { socialAccountKeys } from '../keys';
import { SOCIAL_PROVIDER_LABELS } from '../social';

// Retour du fournisseur après une liaison (KAN-2) : le compte Google ou
// Facebook est lié au compte connecté. La réponse est la liste à jour, posée
// dans le cache pour « Comptes liés », où l'écran de retour renvoie.
export function useCompleteSocialLink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeSocialLink,
    networkMode: 'always',
    onSuccess: (accounts, { provider }) => {
      queryClient.setQueryData(socialAccountKeys.list(), accounts);
      toast.success(`Compte ${SOCIAL_PROVIDER_LABELS[provider]} lié.`);
    },
  });
}
