import { apiClient } from '@/lib/api-client';

import type { SongDetail } from '../types';

// Un cantique avec ses sections triées par position (SongDetailResource), pour
// la fiche et le formulaire de modification.
export async function getSong(id: number): Promise<SongDetail> {
  const { data } = await apiClient.get<{ data: SongDetail }>(`/songs/${id}`);

  return data.data;
}
