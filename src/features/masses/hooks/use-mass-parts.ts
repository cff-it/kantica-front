import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  addMassPart,
  removeMassPart,
  setMassPartOrder,
  updateMassPart,
} from '../api/mass-parts';
import { massKeys } from '../keys';
import type {
  AddMassPartInput,
  MassComposition,
  UpdateMassPartVariables,
} from '../types';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
  isLastCompositionMutation,
  reloadAfterCompositionError,
} from './composition-mutation';

// Éléments d'une messe (KAN-107). Même file que le choix d'un chant et l'ordre
// de chant (voir `composition-mutation.ts`) : les envois d'une messe partent
// l'un après l'autre, et seule la réponse du dernier remplace le cache.

export function useAddMassPart(massUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: (input: AddMassPartInput) => addMassPart(massUuid, input),
    onSuccess: (mass) => applyCompositionResponse(queryClient, massUuid, mass),
    onError: () => reloadAfterCompositionError(queryClient, massUuid),
  });
}

export function useUpdateMassPart(massUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: ({ partId, input }: UpdateMassPartVariables) =>
      updateMassPart(massUuid, partId, input),
    onSuccess: (mass) => applyCompositionResponse(queryClient, massUuid, mass),
    onError: () => reloadAfterCompositionError(queryClient, massUuid),
  });
}

export function useRemoveMassPart(massUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: (partId: number) => removeMassPart(massUuid, partId),
    onSuccess: (mass) => applyCompositionResponse(queryClient, massUuid, mass),
    onError: () => reloadAfterCompositionError(queryClient, massUuid),
  });
}

// Ordre des éléments (glisser-déposer, flèches) : l'écran change tout de suite
// (mise à jour optimiste) ; en cas d'échec, si aucun autre envoi ne suit,
// l'écran revient à l'état d'avant et la messe est rechargée.
export function useSetMassPartOrder(massUuid: string) {
  const queryClient = useQueryClient();
  const detailKey = massKeys.detail(massUuid);

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: (partIds: number[]) => setMassPartOrder(massUuid, partIds),
    onMutate: async (partIds) => {
      await queryClient.cancelQueries({ queryKey: detailKey });
      const previous = queryClient.getQueryData<MassComposition>(detailKey);

      queryClient.setQueryData<MassComposition>(detailKey, (mass) => {
        if (!mass) {
          return mass;
        }

        // Un élément du cache absent de la liste envoyée (ajouté entre-temps,
        // depuis un autre appareil ou par un ajout encore en file) reste en fin
        // de liste au lieu de disparaître de l'écran ; le back refusera la
        // liste incomplète et la messe sera rechargée (revue de la PR).
        const byId = new Map(mass.parts.map((part) => [part.id, part]));
        const sent = new Set(partIds);
        const ordered = partIds.flatMap((id) => {
          const part = byId.get(id);

          return part ? [part] : [];
        });
        const parts = [
          ...ordered,
          ...mass.parts.filter((part) => !sent.has(part.id)),
        ].map((part, index) => ({ ...part, position: index + 1 }));

        return { ...mass, parts };
      });

      return { previous };
    },
    onError: (_error, _partIds, context) => {
      if (context?.previous && isLastCompositionMutation(queryClient, massUuid)) {
        queryClient.setQueryData(detailKey, context.previous);
      }

      reloadAfterCompositionError(queryClient, massUuid);
    },
    onSuccess: (mass) => applyCompositionResponse(queryClient, massUuid, mass),
  });
}
