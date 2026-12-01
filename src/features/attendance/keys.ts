import type { AttendanceOverviewQuery, RankingEntry } from './types';

export const attendanceKeys = {
  all: ['attendance'] as const,
  event: (eventId: number) =>
    [...attendanceKeys.all, 'event', eventId] as const,
  // Écran de choix de l'événement : `overviews()` les regroupe tous (filtre de
  // type et page), pour les recharger après une saisie ou une création.
  overviews: () => [...attendanceKeys.all, 'overview'] as const,
  overview: (params: AttendanceOverviewQuery) =>
    [...attendanceKeys.overviews(), params] as const,
  // Historique de présence du membre connecté (KAN-22), page par page.
  history: () => [...attendanceKeys.all, 'history'] as const,
  // Classements (KAN-3, KAN-26) : `rankings()` les regroupe, pour les
  // recharger après une saisie des présences ou des animateurs d'une messe.
  rankings: () => [...attendanceKeys.all, 'ranking'] as const,
  ranking: (type: 'attendance' | 'animation') =>
    [...attendanceKeys.rankings(), type] as const,
  // Affiche d'un classement (KAN-16), dessinée pour ses lignes et sa période :
  // une nouvelle image quand le classement change.
  poster: (
    type: 'attendance' | 'animation',
    since: string | undefined,
    entries: RankingEntry[],
  ) => [...attendanceKeys.all, 'poster', type, since, entries] as const,
};
