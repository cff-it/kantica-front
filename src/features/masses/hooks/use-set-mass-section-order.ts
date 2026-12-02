import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setMassSectionOrder } from '../api/set-mass-section-order';
import { massKeys } from '../keys';
import type { MassComposition, SetMassSectionOrderVariables } from '../types';
import {
  applyCompositionResponse,
  getCompositionMutationOptions,
  isLastCompositionMutation,
  reloadAfterCompositionError,
} from './composition-mutation';

// Ordre de chant (KAN-17) : chaque case, flèche ou « Refrain entre les
// couplets » envoie la liste complète. L'écran change tout de suite (mise à
// jour optimiste). Même file que le choix et le retrait d'un cantique (voir
// `composition-mutation.ts`). En cas d'échec, si aucun autre envoi ne suit,
// l'écran revient à l'état d'avant et la messe est rechargée ; sinon, la
// réponse du suivant fait foi.
export function useSetMassSectionOrder(massUuid: string) {
  const queryClient = useQueryClient();
  const detailKey = massKeys.detail(massUuid);

  return useMutation({
    ...getCompositionMutationOptions(massUuid),
    mutationFn: (variables: SetMassSectionOrderVariables) =>
      setMassSectionOrder(massUuid, variables),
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
      if (context?.previous && isLastCompositionMutation(queryClient, massUuid)) {
        queryClient.setQueryData(detailKey, context.previous);
      }

      reloadAfterCompositionError(queryClient, massUuid);
    },
    onSuccess: (mass) => applyCompositionResponse(queryClient, massUuid, mass),
  });
}
