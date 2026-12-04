import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createExternal } from '../api/create-external';
import { updateExternal } from '../api/update-external';
import { memberKeys } from '../keys';
import type { SaveExternalVariables } from '../types';

// Ajout (sans `id`) ou modification (avec `id`) d'un externe (KAN-115). La
// liste des externes et les fiches des membres (qui listent leurs externes)
// sont rechargées, même après un échec (externe supprimé entre-temps : sa
// ligne disparaît de l'écran) ; le bouton tourne jusque-là.
export function useSaveExternal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: SaveExternalVariables) =>
      id === undefined ? createExternal(input) : updateExternal(id, input),
    networkMode: 'always',
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: memberKeys.all }),
  });
}
