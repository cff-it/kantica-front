import { apiClient } from '@/lib/api-client';

import type { LiturgicalTheme, LiturgicalThemeInput } from '../types';

// Ajoute un thème liturgique (admin). Réponse 201.
export async function createLiturgicalTheme(
  input: LiturgicalThemeInput,
): Promise<LiturgicalTheme> {
  const { data } = await apiClient.post<{ data: LiturgicalTheme }>(
    '/liturgical-themes',
    input,
  );

  return data.data;
}
