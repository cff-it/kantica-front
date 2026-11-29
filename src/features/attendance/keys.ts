import type { AttendanceOverviewQuery } from './types';

export const attendanceKeys = {
  all: ['attendance'] as const,
  event: (eventId: number) =>
    [...attendanceKeys.all, 'event', eventId] as const,
  // Écran de choix de l'événement : `overviews()` les regroupe tous (filtre de
  // type et page), pour les recharger après une saisie ou une création.
  overviews: () => [...attendanceKeys.all, 'overview'] as const,
  overview: (params: AttendanceOverviewQuery) =>
    [...attendanceKeys.overviews(), params] as const,
};
