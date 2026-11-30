import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createLiturgicalTheme } from '../api/create-liturgical-theme';
import { updateLiturgicalTheme } from '../api/update-liturgical-theme';
import { songKeys } from '../keys';
import type { LiturgicalThemeInput } from '../types';

// Ajout (sans `id`) ou modification (avec `id`) d'un thème liturgique, par
// l'admin (KAN-23). `networkMode: 'always'` : hors ligne, l'échec s'affiche
// tout de suite au lieu d'un bouton qui tourne sans fin. Les thèmes et le
// répertoire (badges des cantiques) sont rechargés avant de rendre la main.
export function useSaveLiturgicalTheme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: LiturgicalThemeInput }) =>
      id === undefined
        ? createLiturgicalTheme(input)
        : updateLiturgicalTheme({ id, input }),
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}
