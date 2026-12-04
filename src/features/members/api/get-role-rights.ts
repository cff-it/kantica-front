import { apiClient } from '@/lib/api-client';

import type { RoleRights } from '../types';

// Droits des rôles (KAN-114, admin) : Admin (tous, non modifiables), Bureau et
// Membre.
export async function getRoleRights(): Promise<RoleRights[]> {
  const { data } = await apiClient.get<{ data: RoleRights[] }>('/roles');

  return data.data;
}
