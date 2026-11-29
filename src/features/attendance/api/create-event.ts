import { apiClient } from '@/lib/api-client';

import type { CreatedEvent, CreateEventInput } from '../types';

// Formulaire « Nouvel événement » (secrétaire, admin) : 201 avec l'événement
// créé. Le back répond 403 pour un autre rôle et 422 par champ (`type`,
// `name`, `date_start`, `location`).
export async function createEvent(
  input: CreateEventInput,
): Promise<CreatedEvent> {
  const { data } = await apiClient.post<{ data: CreatedEvent }>(
    '/events',
    input,
  );

  return data.data;
}
