import { apiClient } from '@/lib/api-client';

import type { SongScore } from '../types';

export type UploadSongScoreVariables = {
  songId: number;
  file: File;
  // Avancement de l'envoi, de 0 à 1.
  onProgress?: (progress: number) => void;
};

// Dépose une partition (admin, KAN-100) : multipart `file`, PDF, JPEG ou PNG de
// 10 Mo au plus. Réponse 201, la partition avec son adresse d'ouverture.
export async function uploadSongScore({
  songId,
  file,
  onProgress,
}: UploadSongScoreVariables): Promise<SongScore> {
  const body = new FormData();
  body.append('file', file);

  const { data } = await apiClient.post<{ data: SongScore }>(
    `/songs/${songId}/scores`,
    body,
    {
      onUploadProgress: (event) => {
        if (event.total) {
          onProgress?.(event.loaded / event.total);
        }
      },
    },
  );

  return data.data;
}
