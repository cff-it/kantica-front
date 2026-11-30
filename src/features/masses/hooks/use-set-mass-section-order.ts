import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setMassSectionOrder } from '../api/set-mass-section-order';
import { massKeys } from '../keys';
import type { MassComposition, SetMassSectionOrderVariables } from '../types';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
  isLastCompositionMutation,
} from './composition-mutation';

// Ordre de chant (KAN-17) : chaque case, flèche ou « Refrain entre les
// couplets » envoie la liste complète. L'écran change tout de suite (mise à
// jour optimiste). Même file que le choix et le retrait d'un cantique (voir
// `composition-mutation.ts`). En cas d'échec, l'écran ne revient à l'état
// d'avant que si aucun autre envoi ne suit (sinon la réponse du suivant fait
// foi), puis la messe est rechargée.
export function useSetMassSectionOrder(massId: number) {
  const queryClient = useQueryClient();
  const detailKey = massKeys.detail(massId);

  return useMutation({
    ...getCompositionMutationOptions(massId),
    mutationFn: (variables: SetMassSectionOrderVariables) =>
      setMassSectionOrder(massId, variables),
    onMutate: async ({ partId, items }) => {
      await queryClient.cancelQueries({ queryKey: detailKey });
      const previous = queryClient.getQueryData<MassComposition>(detailKey);

      queryClient.setQueryData<MassComposition>(detailKey, (mass) =>
        mass
          ? {
              ...mass,
              parts: mass.parts.map((part) =>
                part.id === partId ? { ...part, order: items } : part,
              ),
            }
          : mass,
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous && isLastCompositionMutation(queryClient, massId)) {
        queryClient.setQueryData(detailKey, context.previous);
      }

      void queryClient.invalidateQueries({ queryKey: detailKey });
    },
    onSuccess: (mass) => applyCompositionResponse(queryClient, massId, mass),
  });
}
