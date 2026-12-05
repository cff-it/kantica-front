import { apiClient } from '@/lib/api-client';

import type {
  DuesPaymentInput,
  EventDuesResponse,
  MyDuesResponse,
} from '../types';

// Tableau des cotisations d'un événement (KAN-120) : droit « suivre les
// cotisations » (403 sinon, 404 pour un événement inconnu).
export async function getEventDues(uuid: string): Promise<EventDuesResponse> {
  const { data } = await apiClient.get<EventDuesResponse>(
    `/events/${uuid}/dues`,
  );

  return data;
}

// « Enregistrer un paiement » : 201 avec le tableau. 422 sur `amount` (au-delà
// du reste à payer, « Cette personne a déjà tout payé. »), `paid_on` (dans le
// futur), `comment`, `member_id` (personne non inscrite) ou `dues` (événement
// sans cotisation ou annulé).
export async function recordDuesPayment({
  uuid,
  input,
}: {
  uuid: string;
  input: DuesPaymentInput;
}): Promise<EventDuesResponse> {
  const { data } = await apiClient.post<EventDuesResponse>(
    `/events/${uuid}/dues/payments`,
    input,
  );

  return data;
}

// Annulation d'un paiement : il reste dans l'historique et ne compte plus.
// Réponse : le tableau ; 404 pour un paiement inconnu ou d'un autre événement.
export async function cancelDuesPayment({
  uuid,
  paymentId,
}: {
  uuid: string;
  paymentId: number;
}): Promise<EventDuesResponse> {
  const { data } = await apiClient.put<EventDuesResponse>(
    `/events/${uuid}/dues/payments/${paymentId}/cancellation`,
  );

  return data;
}

// « Mes cotisations » (KAN-120) : le compte connecté seulement.
export async function getMyDues(): Promise<MyDuesResponse> {
  const { data } = await apiClient.get<MyDuesResponse>('/me/dues');

  return data;
}
