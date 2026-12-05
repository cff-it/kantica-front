import { apiClient } from '@/lib/api-client';

import type { MassSlide, MassSlideAction } from '../types';

// Diapositives enregistrées d'une messe (KAN-124) : générées à la première
// lecture, puis mises à jour d'après la messe par le back. Chaque route répond
// par toutes les diapositives de la messe, dans leur ordre.
export async function getMassSlides(massUuid: string): Promise<MassSlide[]> {
  const { data } = await apiClient.get<{ data: MassSlide[] }>(
    `/masses/${massUuid}/slides`,
  );

  return data.data;
}

// « Mettre à jour » (`refresh`), « Garder mes retouches » et « Garder »
// (`keep`), « Supprimer » (`delete`) une diapositive.
export async function applyMassSlideAction(
  massUuid: string,
  slideUuid: string,
  action: MassSlideAction,
): Promise<MassSlide[]> {
  const path = `/masses/${massUuid}/slides/${slideUuid}`;
  const { data } =
    action === 'delete'
      ? await apiClient.delete<{ data: MassSlide[] }>(path)
      : await apiClient.post<{ data: MassSlide[] }>(`${path}/${action}`);

  return data.data;
}

// « Réinitialiser les diapositives » : elles repartent du programme.
export async function resetMassSlides(massUuid: string): Promise<MassSlide[]> {
  const { data } = await apiClient.post<{ data: MassSlide[] }>(
    `/masses/${massUuid}/slides/reset`,
  );

  return data.data;
}
