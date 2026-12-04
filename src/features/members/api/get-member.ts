import { apiClient } from '@/lib/api-client';
import type { User } from '@/types';

// Fiche d'un membre (UserResource, relations chargées : profil, prénoms),
// désigné par son UUID (KAN-113).
export async function getMember(uuid: string): Promise<User> {
  const { data } = await apiClient.get<{ data: User }>(`/members/${uuid}`);

  return data.data;
}
