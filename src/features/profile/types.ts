// Information facultative d'une ligne du répertoire (KAN-103,
// `SongListColumn` du back) : titre, page et boutons rapides sont toujours là.
export type SongListColumn =
  | 'author'
  | 'categories'
  | 'mass_setting'
  | 'reference'
  | 'last_sung';

// Vue de la saisie des présences d'un événement qui prend des inscriptions
// (KAN-121) : tableau des inscrits, ou toute la chorale par pupitre.
export type AttendanceView = 'subscribers' | 'choir';

// Préférences du compte connecté (`UserPreferencesResource`, KAN-103) :
// `theme` et `lyrics_size` valent null tant que l'écran n'a pas enregistré ceux
// du navigateur, `attendance_view` tant qu'aucune vue n'a été choisie.
export type UserPreferences = {
  song_list_columns: SongListColumn[];
  theme: 'light' | 'dark' | null;
  lyrics_size: number | null;
  attendance_view: AttendanceView | null;
};

// Corps de `PATCH /api/me/preferences` : seules les clés envoyées changent.
export type UserPreferencesInput = Partial<UserPreferences>;
