import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteMassSetting } from '../api/delete-mass-setting';
import { songKeys } from '../keys';

// Suppression d'une messe chantée par l'admin (KAN-99, décision du cadrage) :
// ses chants restent, sans messe chantée ; le répertoire est rechargé.
export function useDeleteMassSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMassSetting,
    networkMode: 'always',
    onSettled: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}
