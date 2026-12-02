import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { preferenceKeys } from '../keys';
import { toggleSongListColumn } from '../preferences';
import type {
  SongListColumn,
  UserPreferences,
  UserPreferencesInput,
} from '../types';
import { useUpdatePreferences } from './use-update-preferences';

// Liste demandée en dernier : celle du dernier envoi en cours, sinon celle du
// cache. La mise à jour optimiste n'est rangée dans le cache qu'après
// l'annulation des lectures en cours (asynchrone) : trois cases cochées coup
// sur coup partiraient sinon de la même liste, et la dernière effacerait les
// deux autres.
function getLatestColumns(
  queryClient: QueryClient,
): readonly SongListColumn[] | undefined {
  const pending = queryClient
    .getMutationCache()
    .findAll({ mutationKey: preferenceKeys.all, status: 'pending' })
    .sort((a, b) => a.mutationId - b.mutationId)
    .map(
      (mutation) =>
        (mutation.state.variables as UserPreferencesInput | undefined)
          ?.song_list_columns,
    )
    .filter((columns) => columns !== undefined);

  return (
    pending.at(-1) ??
    queryClient.getQueryData<UserPreferences>(preferenceKeys.all)
      ?.song_list_columns
  );
}

// Coche ou décoche une information de la liste du répertoire (KAN-103) : la
// liste complète part au compte, calculée sur la dernière demandée.
export function useToggleSongListColumn() {
  const queryClient = useQueryClient();
  const { mutate } = useUpdatePreferences();

  return useCallback(
    (column: SongListColumn, shown: boolean) => {
      const columns = getLatestColumns(queryClient);

      if (columns) {
        mutate({
          song_list_columns: toggleSongListColumn(columns, column, shown),
        });
      }
    },
    [queryClient, mutate],
  );
}
