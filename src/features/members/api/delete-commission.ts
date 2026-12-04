import { apiClient } from '@/lib/api-client';

// Suppression d'une commission (KAN-114, admin) : ses membres perdent ses
// droits, ceux de leur rôle restent.
export async function deleteCommission(id: number): Promise<void> {
  await apiClient.delete(`/commissions/${id}`);
}
