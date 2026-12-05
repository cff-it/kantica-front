// Présences : saisie des présences d'un événement (KAN-12), Top 7 de la
// présence aux répétitions (KAN-3, KAN-122), Top 3 de l'animation (KAN-26),
// affiches à partager (KAN-16), historique de présence du membre (KAN-22).
// Depuis KAN-118, les événements (liste, fiche, « À saisir ») sont dans
// `features/events` ; les classements en sont une sous-page.
// `attendanceKeys` sert aux messes, qui rechargent les classements quand leurs
// animateurs changent.
export { AttendanceHistoryPage } from './pages/attendance-history-page';
export { AttendanceRankingsPage } from './pages/attendance-rankings-page';
export { EventAttendancesPage } from './pages/event-attendances-page';
export { attendanceKeys } from './keys';
