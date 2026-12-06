import { apiClient } from '@/lib/api-client';

import type { MassSlide, MassSlideAction, SlideObject } from '../types';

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

// Contenu d'une diapositive enregistré depuis l'éditeur (KAN-125) : la liste
// complète de ses objets, dans l'ordre d'empilement.
export async function updateMassSlide(
  massUuid: string,
  slideUuid: string,
  objects: SlideObject[],
): Promise<MassSlide[]> {
  const { data } = await apiClient.put<{ data: MassSlide[] }>(
    `/masses/${massUuid}/slides/${slideUuid}`,
    { objects },
  );

  return data.data;
}

// Diapositive ajoutée (KAN-126) : « Nouvelle diapositive » (sans objet) ou
// « Dupliquer » (les objets de la diapositive copiée), placée derrière `after`
// (`null` : au début). Renvoie la liste et l'UUID de la diapositive ajoutée.
export async function createMassSlide(
  massUuid: string,
  after: string | null,
  objects: SlideObject[],
): Promise<{ slides: MassSlide[]; slideUuid: string }> {
  const { data } = await apiClient.post<{
    data: MassSlide[];
    meta: { slide: string };
  }>(`/masses/${massUuid}/slides`, { after, objects });

  return { slides: data.data, slideUuid: data.meta.slide };
}

// Diapositive déplacée derrière `after` (`null` : au début), par le
// glisser-déposer des miniatures ou « Annuler » (KAN-126).
export async function moveMassSlide(
  massUuid: string,
  slideUuid: string,
  after: string | null,
): Promise<MassSlide[]> {
  const { data } = await apiClient.post<{ data: MassSlide[] }>(
    `/masses/${massUuid}/slides/${slideUuid}/move`,
    { after },
  );

  return data.data;
}

// Diapositive supprimée remise derrière `after` par « Annuler » (KAN-126) :
// elle sort de la corbeille avec son contenu.
export async function restoreMassSlide(
  massUuid: string,
  slideUuid: string,
  after: string | null,
): Promise<MassSlide[]> {
  const { data } = await apiClient.post<{ data: MassSlide[] }>(
    `/masses/${massUuid}/slides/${slideUuid}/restore`,
    { after },
  );

  return data.data;
}

// « Réinitialiser les diapositives » : elles repartent du programme.
export async function resetMassSlides(massUuid: string): Promise<MassSlide[]> {
  const { data } = await apiClient.post<{ data: MassSlide[] }>(
    `/masses/${massUuid}/slides/reset`,
  );

  return data.data;
}
