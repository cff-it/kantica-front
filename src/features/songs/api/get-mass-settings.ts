import { apiClient } from '@/lib/api-client';

import type { MassSetting } from '../types';

// Messes chantées (KAN-99), par nom, chacune avec ses chants : écran « Messes
// chantées », formulaire d'un chant et filtre du répertoire.
export async function getMassSettings(): Promise<MassSetting[]> {
  const { data } = await apiClient.get<{ data: MassSetting[] }>(
    '/mass-settings',
  );

  return data.data;
}
