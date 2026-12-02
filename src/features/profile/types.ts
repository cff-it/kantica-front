// Information facultative d'une ligne du répertoire (KAN-103,
// `SongListColumn` du back) : titre, page et boutons rapides sont toujours là.
export type SongListColumn =
  | 'author'
  | 'categories'
  | 'mass_setting'
  | 'reference'
  | 'last_sung';

// Préférences du compte connecté (`UserPreferencesResource`, KAN-103) :
// `theme` et `lyrics_size` valent null tant que l'écran n'a pas enregistré ceux
// du navigateur.
export type UserPreferences = {
  song_list_columns: SongListColumn[];
  theme: 'light' | 'dark' | null;
  lyrics_size: number | null;
};

// Corps de `PATCH /api/me/preferences` : seules les clés envoyées changent.
export type UserPreferencesInput = Partial<UserPreferences>;
