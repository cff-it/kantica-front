import { apiClient } from '@/lib/api-client';

import type { AttendanceOverview } from '../types';

// Onglet « À saisir » (droit « saisir les présences ») : le groupe `to_record`
// de l'écran des présences (KAN-12), filtré par type. Les deux autres groupes
// de la réponse ne servent pas : la liste les montre dans ses onglets.
export async function getEventsToRecord(
  type: number | undefined,
): Promise<AttendanceOverview> {
  const { data } = await apiClient.get<AttendanceOverview>(
    '/events/attendance-overview',
    { params: { type } },
  );

  return data;
}
