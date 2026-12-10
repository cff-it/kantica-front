import { apiClient } from '@/lib/api-client';

import type { RegisterResponse } from '../types';

// Crée le compte de l'identité gardée sous le ticket (KAN-2) : en attente de
// validation et connecté d'office, comme une inscription.
export async function registerWithSocialAccount(
  ticket: string,
): Promise<RegisterResponse> {
  const { data } = await apiClient.post<RegisterResponse>(
    '/auth/social/register',
    { ticket },
  );

  return data;
}
