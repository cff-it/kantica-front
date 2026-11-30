import { apiClient } from '@/lib/api-client';

import type { AttendanceHistoryPage } from '../types';

// Historique de présence du membre connecté (KAN-22) : une page de 20
// événements saisis, du plus récent au plus ancien, avec le résumé et le
// total depuis janvier 2023 dans `meta`. Aucun identifiant de membre : le back
// lit le compte du jeton.
export async function getAttendanceHistory(
  page: number,
): Promise<AttendanceHistoryPage> {
  const { data } = await apiClient.get<AttendanceHistoryPage>(
    '/me/attendances',
    { params: { page } },
  );

  return data;
}
