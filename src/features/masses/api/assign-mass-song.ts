import { apiClient } from '@/lib/api-client';

import type { AssignMassSongVariables, MassComposition } from '../types';

// Cantique d'une partie (KAN-7) : associé ou remplacé, avec l'ordre de chant
// du répertoire. Renvoie la messe composée.
export async function assignMassSong(
  massUuid: string,
  { partId, songId }: AssignMassSongVariables,
): Promise<MassComposition> {
  const { data } = await apiClient.put<{ data: MassComposition }>(
    `/masses/${massUuid}/parts/${partId}/song`,
    { song_id: songId },
  );

  return data.data;
}
