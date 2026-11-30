import { apiClient } from '@/lib/api-client';

import type { LiturgicalTheme } from '../types';

// Thèmes liturgiques (KAN-23), dans l'ordre de leur création : ceux de départ
// dans l'ordre de l'année liturgique, puis ceux ajoutés par l'admin.
export async function getLiturgicalThemes(): Promise<LiturgicalTheme[]> {
  const { data } = await apiClient.get<{ data: LiturgicalTheme[] }>(
    '/liturgical-themes',
  );

  return data.data;
}
