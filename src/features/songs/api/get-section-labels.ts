import { apiClient } from '@/lib/api-client';

// Libellés des strophes « autre » déjà utilisés dans le répertoire (KAN-97),
// du plus utilisé au moins utilisé, 50 au plus : suggestions du champ
// « Libellé » du formulaire d'un chant. Réservé à l'admin, comme la saisie.
export async function getSectionLabels(): Promise<string[]> {
  const { data } = await apiClient.get<{ data: string[] }>(
    '/songs/section-labels',
  );

  return data.data;
}
