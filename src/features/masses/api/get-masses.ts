import { apiClient } from '@/lib/api-client';

import type { MassesPage, MassesQuery } from '../types';

// Liste des messes (KAN-21) : « À venir » (à partir du jour même, à l'heure de
// la chorale) ou « Passées », 20 par page.
export async function getMasses(params: MassesQuery): Promise<MassesPage> {
  const { data } = await apiClient.get<MassesPage>('/masses', { params });

  return data;
}
