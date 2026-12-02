import { apiClient } from '@/lib/api-client';

import type { SongScore } from '../types';

// Masque ou montre une partition (admin, KAN-100). Une partition masquée n'est
// montrée qu'à l'admin.
export async function updateSongScore({
  songId,
  scoreId,
  isMasked,
}: {
  songId: number;
  scoreId: number;
  isMasked: boolean;
}): Promise<SongScore> {
  const { data } = await apiClient.patch<{ data: SongScore }>(
    `/songs/${songId}/scores/${scoreId}`,
    { is_masked: isMasked },
  );

  return data.data;
}
