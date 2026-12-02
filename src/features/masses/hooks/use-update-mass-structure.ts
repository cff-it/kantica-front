import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { isForbiddenError } from '@/lib/api-errors';

import { updateMassStructure } from '../api/update-mass-structure';
import { massKeys } from '../keys';

// Enregistrement de la structure (KAN-107). La réponse remplace la structure en
// cache. Notifications posées ici : elles s'affichent même si l'écran est
// quitté pendant l'envoi ; une 422 reste au formulaire, sous les champs.
export function useUpdateMassStructure() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMassStructure,
    networkMode: 'always',
    onSuccess: (structure) => {
      queryClient.setQueryData(massKeys.structure(), structure);
      toast.success('Structure des messes enregistrée.');
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 422) {
        return;
      }

      toast.error(
        isForbiddenError(error)
          ? "Vous n'avez pas le droit de régler la structure des messes."
          : "Impossible d'enregistrer la structure. Réessayez.",
      );
    },
  });
}
