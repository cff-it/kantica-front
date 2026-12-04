import { apiClient } from '@/lib/api-client';
import type { User } from '@/types';

import type { UpdateMemberInput } from '../types';

// Modifie la fiche d'un autre membre (bureau, admin). L'email et le statut
// du compte ne changent jamais ici.
export async function updateMember(
  uuid: string,
  input: UpdateMemberInput,
): Promise<User> {
  const { data } = await apiClient.put<{ data: User }>(
    `/members/${uuid}`,
    input,
  );

  return data.data;
}
