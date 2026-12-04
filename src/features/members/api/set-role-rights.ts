import { apiClient } from '@/lib/api-client';
import type { Right, Role } from '@/types';

import type { RoleRights } from '../types';

// Droits du Bureau ou du Membre (KAN-114, admin) : la liste complète. Ceux de
// l'admin ne se règlent pas (404).
export async function setRoleRights(
  role: Exclude<Role, 'admin'>,
  rights: Right[],
): Promise<RoleRights> {
  const { data } = await apiClient.put<{ data: RoleRights }>(
    `/roles/${role}/rights`,
    { rights },
  );

  return data.data;
}
