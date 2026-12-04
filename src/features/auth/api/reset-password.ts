import { apiClient } from '@/lib/api-client';

import type { PasswordResetResponse, ResetPasswordPayload } from '../types';

// Nouveau mot de passe, depuis le lien reçu par mail (KAN-85).
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<PasswordResetResponse> {
  const { data } = await apiClient.post<PasswordResetResponse>(
    '/password/reset',
    payload,
  );

  return data;
}
