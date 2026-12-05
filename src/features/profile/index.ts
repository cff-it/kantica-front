export { PreferencesPage } from './pages/preferences-page';
export { ProfilePage } from './pages/profile-page';
// Préférences du compte (KAN-103) : suivies par `AppLayout` (thème, taille du
// texte), lues par le répertoire (informations de chaque chant).
export { usePreferencesSync } from './hooks/use-preferences-sync';
export { useSongListColumns } from './hooks/use-song-list-columns';
// Vue de la saisie des présences (KAN-121), lue et enregistrée par la saisie.
export { useAttendanceView } from './hooks/use-attendance-view';
export type { AttendanceView, SongListColumn } from './types';
