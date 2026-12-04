import { apiClient } from '@/lib/api-client';

import type { ExternalsPage, ExternalsQuery } from '../types';

// Liste des externes (KAN-115, droit « gérer les membres ») : 20 par page, par
// nom puis prénom ; recherche dans le nom et le prénom, filtre de type.
export async function getExternals(
  params: ExternalsQuery = {},
): Promise<ExternalsPage> {
  const { data } = await apiClient.get<ExternalsPage>('/externals', {
    params,
  });

  return data;
}
