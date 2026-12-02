import { apiClient } from '@/lib/api-client';

// Retire une partition (admin, KAN-100) : la ligne et le fichier. Réponse 204.
export async function deleteSongScore({
  songId,
  scoreId,
}: {
  songId: number;
  scoreId: number;
}): Promise<void> {
  await apiClient.delete(`/songs/${songId}/scores/${scoreId}`);
}
