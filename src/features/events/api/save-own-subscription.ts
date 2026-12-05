import { apiClient } from '@/lib/api-client';

import type { EventDetail, OwnSubscriptionInput } from '../types';

// « S'inscrire », « Modifier mon inscription » et « Me réinscrire » (KAN-119),
// tout membre, tant que les inscriptions sont ouvertes. La réponse est la
// fiche ; 422 sur `subscription` (inscriptions qui ne sont pas ou plus
// ouvertes), `reason`, `message` ou `guest_ids` (invité retiré des externes,
// ou déjà invité par un autre membre).
export async function saveOwnSubscription({
  uuid,
  input,
}: {
  uuid: string;
  input: OwnSubscriptionInput;
}): Promise<EventDetail> {
  const { data } = await apiClient.put<{ data: EventDetail }>(
    `/events/${uuid}/subscription`,
    input,
  );

  return data.data;
}
