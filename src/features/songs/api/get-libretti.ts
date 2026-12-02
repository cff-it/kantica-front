import { apiClient } from '@/lib/api-client';

import type { Libretto } from '../types';

// Livrets de la chorale (KAN-96), dans l'ordre de leur création, chacun avec
// son nombre de chants : écran « Livrets », formulaire d'un chant et choix
// d'un livret au-dessus du répertoire.
export async function getLibretti(): Promise<Libretto[]> {
  const { data } = await apiClient.get<{ data: Libretto[] }>('/libretti');

  return data.data;
}
