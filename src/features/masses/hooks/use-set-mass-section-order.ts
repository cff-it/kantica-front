import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setMassSectionOrder } from '../api/set-mass-section-order';
import { massKeys } from '../keys';
import type { MassComposition, SetMassSectionOrderVariables } from '../types';

// Ordre de chant (KAN-17) : chaque case, flèche ou « Refrain entre les
// couplets » envoie la liste complète. L'écran change tout de suite (mise à
// jour optimiste) ; les envois d'une même messe passent l'un après l'autre
// (`scope`), et seule la réponse du dernier remplace la messe du cache : une
// réponse plus ancienne ferait revenir l'écran en arrière un instant. En cas
// d'échec, l'écran revient à l'état d'avant et la messe est rechargée.
export function useSetMassSectionOrder(massId: number) {
  const queryClient = useQueryClient();
  const detailKey = massKeys.detail(massId);
  const mutationKey = massKeys.sectionOrder(massId);

  return useMutation({
    mutationKey,
    mutationFn: (variables: SetMassSectionOrderVariables) =>
      setMassSectionOrder(massId, variables),
    scope: { id: `mass-section-order-${massId}` },
    networkMode: 'always',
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
      if (context?.previous) {
        queryClient.setQueryData(detailKey, context.previous);
      }

      void queryClient.invalidateQueries({ queryKey: detailKey });
    },
    onSuccess: (mass) => {
      if (queryClient.isMutating({ mutationKey }) <= 1) {
        queryClient.setQueryData(detailKey, mass);
      }
    },
  });
}
