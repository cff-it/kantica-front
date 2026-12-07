import { apiClient } from '@/lib/api-client';

import type { MassSlideImage } from '../types';

// Image envoyée pour les diapositives d'une messe (KAN-127) : multipart
// `file`, PNG ou JPEG de 10 Mo au plus. Réponse 201 : son UUID, que cite
// l'objet image posé ensuite sur une diapositive, et sa taille affichée.
// `onProgress` reçoit l'avancement de l'envoi, de 0 à 1.
export async function uploadMassSlideImage(
  massUuid: string,
  file: File,
  onProgress?: (progress: number) => void,
): Promise<MassSlideImage> {
  const body = new FormData();
  body.append('file', file);

  const { data } = await apiClient.post<{ data: MassSlideImage }>(
    `/masses/${massUuid}/slide-images`,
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

// Fichier d'une image, lu avec le jeton : une `<img>` ne l'enverrait pas.
export async function getMassSlideImage(
  massUuid: string,
  imageUuid: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(
    `/masses/${massUuid}/slide-images/${imageUuid}`,
    { responseType: 'blob', signal },
  );

  return data;
}
