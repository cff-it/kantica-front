import type { QueryClient } from '@tanstack/react-query';

import { massKeys } from '../keys';
import type { MassComposition } from '../types';

// Règles communes aux trois mutations de la composition d'une messe (cantique
// choisi, retiré, ordre de chant ; revue de la PR) :
// - elles partagent une file (`scope`) : les envois d'une messe partent l'un
//   après l'autre, dans l'ordre des gestes ;
// - chaque réponse est la messe composée, mais seule celle du dernier envoi
//   remplace le cache : une réponse plus ancienne ferait revenir l'écran en
//   arrière, en effaçant un changement optimiste encore en route.
export function getCompositionMutationOptions(massId: number) {
  return {
    mutationKey: massKeys.composition(massId),
    scope: { id: `mass-composition-${massId}` },
    networkMode: 'always' as const,
  };
}

// Pendant les rappels d'une mutation, elle compte encore parmi les envois en
// cours : `1` veut dire « aucun autre envoi après elle ».
export function isLastCompositionMutation(
  queryClient: QueryClient,
  massId: number,
): boolean {
  return (
    queryClient.isMutating({ mutationKey: massKeys.composition(massId) }) <= 1
  );
}

// Échec d'un envoi : la messe est rechargée pour se recaler sur le back, mais
// seulement s'il était le dernier de la file. Sinon, la réponse du suivant fait
// foi, et un rechargement écraserait un instant ses changements optimistes
// (revue de la PR).
export function reloadAfterCompositionError(
  queryClient: QueryClient,
  massId: number,
) {
  if (isLastCompositionMutation(queryClient, massId)) {
    void queryClient.invalidateQueries({ queryKey: massKeys.detail(massId) });
  }
}

export function applyCompositionResponse(
  queryClient: QueryClient,
  massId: number,
  mass: MassComposition,
) {
  if (isLastCompositionMutation(queryClient, massId)) {
    queryClient.setQueryData(massKeys.detail(massId), mass);
  }

  // La colonne « Chants » des listes change, et le programme (KAN-5) suit la
  // composition.
  void queryClient.invalidateQueries({ queryKey: massKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: massKeys.program(massId) });
}
