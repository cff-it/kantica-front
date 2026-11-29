import { apiClient } from '@/lib/api-client';

import type { AttendanceOverview, AttendanceOverviewQuery } from '../types';

// Écran de choix de l'événement (secrétaire, admin) : trois groupes, « À
// saisir », « À venir » (10 au plus) et « Déjà saisis » (20 par page). `type`
// filtre les trois groupes et leurs totaux. Le back répond 403 pour un autre
// rôle et 422 pour un type inconnu ou une page au-delà de 100 000.
export async function getAttendanceOverview(
  params: AttendanceOverviewQuery,
): Promise<AttendanceOverview> {
  const { data } = await apiClient.get<AttendanceOverview>(
    '/events/attendance-overview',
    { params },
  );

  return data;
}
