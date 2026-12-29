import { apiClient } from '@/lib/api-client';
import {
  getFilenameFromDisposition,
  readBlobErrorBody,
} from '@/lib/download-file';

// PDF d'un document rédigé, fabriqué par le back et lu en `Blob`.
export async function downloadDocumentPdf(
  uuid: string,
): Promise<{ blob: Blob; filename: string }> {
  try {
    const response = await apiClient.get<Blob>(`/documents/${uuid}/pdf`, {
      responseType: 'blob',
    });

    return {
      blob: response.data,
      filename:
        getFilenameFromDisposition(response.headers['content-disposition']) ??
        'document.pdf',
    };
  } catch (error) {
    throw await readBlobErrorBody(error);
  }
}
