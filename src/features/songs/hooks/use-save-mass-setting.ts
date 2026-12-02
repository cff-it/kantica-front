import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createMassSetting } from '../api/create-mass-setting';
import { updateMassSetting } from '../api/update-mass-setting';
import { songKeys } from '../keys';
import type { MassSettingInput } from '../types';

// Ajout (sans `id`) ou modification (avec `id`) d'une messe chantée, par
// l'admin (KAN-99). Son nom se lit dans le répertoire et sur les fiches :
// `songKeys.all` est rechargé (les messes chantées sont dessous).
export function useSaveMassSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: MassSettingInput }) =>
      id === undefined
        ? createMassSetting(input)
        : updateMassSetting({ id, input }),
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}
