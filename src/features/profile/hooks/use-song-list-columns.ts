import { DEFAULT_SONG_LIST_COLUMNS } from '../preferences';
import type { SongListColumn } from '../types';
import { usePreferences } from './use-preferences';

// Informations de la liste du répertoire choisies par le compte (KAN-103).
// undefined tant que les préférences se chargent : la liste attend, plutôt que
// de changer de colonnes sous les yeux. Auteur et catégories si elles n'ont pas
// pu être lues : le répertoire reste consultable.
export function useSongListColumns(): readonly SongListColumn[] | undefined {
  const { data, isError } = usePreferences();

  if (data) {
    return data.song_list_columns;
  }

  return isError ? DEFAULT_SONG_LIST_COLUMNS : undefined;
}
