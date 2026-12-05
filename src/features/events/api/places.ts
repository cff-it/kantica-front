import { apiClient } from '@/lib/api-client';

import type { Place, PlaceInput } from '../types';

// Lieux (KAN-117), par nom, chacun avec `events_count` : tous les rôles.
export async function getPlaces(): Promise<Place[]> {
  const { data } = await apiClient.get<{ data: Place[] }>('/places');

  return data.data;
}

// Ajout (`POST`, 201) ou modification complète (`PUT`) d'un lieu, droit
// « gérer les événements » : 422 sur `name` (« Ce lieu existe déjà. »),
// `latitude` ou `longitude`.
export async function savePlace({
  id,
  input,
}: {
  id?: number;
  input: PlaceInput;
}): Promise<Place> {
  const { data } = id
    ? await apiClient.put<{ data: Place }>(`/places/${id}`, input)
    : await apiClient.post<{ data: Place }>('/places', input);

  return data.data;
}

// Suppression d'un lieu : 204 ; 422 (`place`) s'il sert à un événement.
export async function deletePlace(id: number): Promise<void> {
  await apiClient.delete(`/places/${id}`);
}
