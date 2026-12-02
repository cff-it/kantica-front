import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { updatePreferences } from '../api/update-preferences';
import { preferenceKeys } from '../keys';
import type { UserPreferences } from '../types';

// Enregistrement des préférences (KAN-103). Le choix s'affiche aussitôt (mise à
// jour optimiste du cache) ; les envois partent l'un après l'autre (`scope`).
// Seul le dernier envoi en cours range l'état du serveur dans le cache : sa
// réponse après un succès, une relecture après un échec. Un envoi plus ancien
// qui se termine ne reprend donc pas le choix suivant, encore en route, et un
// échec ne remet pas une valeur périmée. La notification d'échec est posée ici,
// une seule à la fois (`id`) : elle s'affiche même si l'écran est quitté.
export function useUpdatePreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: preferenceKeys.all,
    mutationFn: updatePreferences,
    networkMode: 'always',
    scope: { id: 'preferences' },
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey: preferenceKeys.all });
      queryClient.setQueryData<UserPreferences>(preferenceKeys.all, (current) =>
        current ? { ...current, ...changes } : current,
      );
    },
    onError: () => {
      toast.error("Impossible d'enregistrer vos préférences. Réessayez.", {
        id: 'preferences-error',
      });
    },
    // L'envoi qui se termine compte encore parmi les envois en cours.
    onSettled: async (preferences) => {
      if (queryClient.isMutating({ mutationKey: preferenceKeys.all }) > 1) {
        return;
      }

      if (preferences) {
        queryClient.setQueryData(preferenceKeys.all, preferences);

        return;
      }

      await queryClient.invalidateQueries({ queryKey: preferenceKeys.all });
    },
  });
}
