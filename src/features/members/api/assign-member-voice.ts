import { apiClient } from '@/lib/api-client';
import type { User, Voice } from '@/types';

// Attribue le pupitre d'un membre (droit « gérer les membres ») et, depuis
// KAN-116, son type de voix : `type` est le nom du type dans ce pupitre, ou
// `null` pour le retirer. Sans `type`, le back garde le type tant que le
// pupitre ne change pas. Le reste de la fiche ne change pas. La réponse a le
// format de `GET /members/{uuid}`. Le back répond 422 si le membre n'a pas
// encore de fiche.
export async function assignMemberVoice(
  uuid: string,
  voice: Voice,
  type?: string | null,
): Promise<User> {
  const { data } = await apiClient.put<{ data: User }>(
    `/members/${uuid}/voice`,
    type === undefined ? { voice } : { voice, type },
  );

  return data.data;
}
