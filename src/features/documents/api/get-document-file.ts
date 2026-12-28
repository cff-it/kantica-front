import { isSafeFileUrl } from '../utils';

// Octets du PDF d'un document importé, lus à son adresse signée : sans jeton,
// donc sans `apiClient`.
export async function getDocumentFile(url: string): Promise<ArrayBuffer> {
  if (!isSafeFileUrl(url)) {
    throw new Error('Adresse de fichier refusée.');
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Lecture du PDF : ${response.status}`);
  }

  return response.arrayBuffer();
}
