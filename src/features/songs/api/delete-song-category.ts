import { apiClient } from '@/lib/api-client';

// Supprime une catégorie de l'ordinaire de la liturgie ou un thème (admin) :
// les chants qui la portaient la perdent. Réponse 204. Un temps liturgique ne
// se supprime pas (422).
export async function deleteSongCategory(id: number): Promise<void> {
  await apiClient.delete(`/song-categories/${id}`);
}
