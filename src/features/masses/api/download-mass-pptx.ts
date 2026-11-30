import { apiClient } from '@/lib/api-client';
import {
  getFilenameFromDisposition,
  readBlobErrorBody,
} from '@/lib/download-file';

import type { MassPptxFile } from '../types';

// PPTX d'une messe (KAN-19) : le back renvoie le fichier lui-même, lu en
// `Blob` ; son nom vient de `Content-Disposition`. Une erreur (422 d'une messe
// sans cantique) est relue en JSON pour en afficher le message.
export async function downloadMassPptx(id: number): Promise<MassPptxFile> {
  try {
    const response = await apiClient.get<Blob>(`/masses/${id}/pptx`, {
      responseType: 'blob',
    });

    return {
      blob: response.data,
      filename:
        getFilenameFromDisposition(response.headers['content-disposition']) ??
        `messe-${id}.pptx`,
    };
  } catch (error) {
    throw await readBlobErrorBody(error);
  }
}
