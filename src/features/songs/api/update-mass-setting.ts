import { apiClient } from '@/lib/api-client';

import type { MassSetting, UpdateMassSettingVariables } from '../types';

// Modifie le nom et le compositeur d'une messe chantée (admin, KAN-99) : ses
// chants restent.
export async function updateMassSetting({
  id,
  input,
}: UpdateMassSettingVariables): Promise<MassSetting> {
  const { data } = await apiClient.put<{ data: MassSetting }>(
    `/mass-settings/${id}`,
    input,
  );

  return data.data;
}
