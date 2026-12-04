import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createVoiceType } from '../api/create-voice-type';
import { updateVoiceType } from '../api/update-voice-type';
import { memberKeys } from '../keys';
import type { SaveVoiceTypeVariables } from '../types';

// Ajout (sans `id`) ou renommage (avec `id`) d'un type de voix (KAN-116,
// admin). `networkMode: 'always'` : hors ligne, l'échec s'affiche tout de
// suite. Les types, les fiches et la liste des membres (qui affichent le nom du
// type) sont rechargés, même après un échec (type supprimé entre-temps : sa
// ligne disparaît de l'écran) ; le bouton tourne jusque-là.
export function useSaveVoiceType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: SaveVoiceTypeVariables) =>
      id === undefined ? createVoiceType(input) : updateVoiceType(id, input.name),
    networkMode: 'always',
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: memberKeys.all }),
  });
}
