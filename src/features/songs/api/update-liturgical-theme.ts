import { apiClient } from '@/lib/api-client';

import type { LiturgicalTheme, UpdateLiturgicalThemeVariables } from '../types';

// Modifie le nom et la couleur d'un thème liturgique (admin).
export async function updateLiturgicalTheme({
  id,
  input,
}: UpdateLiturgicalThemeVariables): Promise<LiturgicalTheme> {
  const { data } = await apiClient.put<{ data: LiturgicalTheme }>(
    `/liturgical-themes/${id}`,
    input,
  );

  return data.data;
}
