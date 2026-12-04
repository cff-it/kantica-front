import { apiClient } from '@/lib/api-client';

import type { ForgotPasswordInput } from '../schemas';
import type { PasswordResetResponse } from '../types';

// Demande d'un lien pour choisir un nouveau mot de passe (KAN-85).
export async function requestPasswordReset(
  input: ForgotPasswordInput,
): Promise<PasswordResetResponse> {
  const { data } = await apiClient.post<PasswordResetResponse>(
    '/password/forgot',
    input,
  );

  return data;
}
