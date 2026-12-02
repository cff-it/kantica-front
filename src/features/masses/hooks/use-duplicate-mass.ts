import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { duplicateMass } from '../api/duplicate-mass';
import { massKeys } from '../keys';
import { getCreatedReadingsWarning } from '../readings';

// Message d'un échec de la duplication qui ne concerne pas un champ : 404, la
// messe source a disparu ; 403, droit retiré ; sinon, un nouvel essai.
function getDuplicateErrorMessage(error: unknown): string {
  if (isNotFoundError(error)) {
    return "Cette messe n'existe plus.";
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de dupliquer une messe.";
  }

  return 'Impossible de dupliquer la messe. Réessayez.';
}

export function useDuplicateMass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: duplicateMass,
    // Comme `useCreateMass` : l'échec doit s'afficher tout de suite, même hors
    // ligne.
    networkMode: 'always',
    // Toasts ici et non dans le formulaire : ils s'affichent même si la liste
    // est quittée pendant l'envoi (les rappels de `mutate` ne sont plus appelés
    // une fois le composant démonté ; revue de la PR). Une 422 reste au
    // formulaire, sous le champ.
    // La copie prend les lectures de sa date (KAN-109) : un avertissement si
    // l'AELF n'a pas répondu.
    onSuccess: ({ readings }) => {
      toast.success('Messe dupliquée.');

      const warning = getCreatedReadingsWarning(readings);

      if (warning) {
        toast.warning(warning);
      }
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 422) {
        return;
      }

      toast.error(getDuplicateErrorMessage(error));
    },
    // La copie entre dans l'un des onglets ; une source disparue (404) en sort.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: massKeys.lists() });
    },
  });
}
