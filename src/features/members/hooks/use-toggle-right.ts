import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { toggleRight } from '@/lib/rights';
import type { Right } from '@/types';

import { rightsKeys } from '../keys';
import { isSameHolder, readHolderRights } from '../rights';
import type { RightsHolder, SetRightsVariables } from '../types';
import { useSetRights } from './use-set-rights';

// Droits demandés en dernier pour ce titulaire : ceux du dernier envoi en
// cours, sinon ceux du cache. La mise à jour optimiste n'est rangée qu'après
// l'annulation des lectures en cours (asynchrone) : deux cases cochées coup sur
// coup partiraient sinon de la même liste, et la seconde effacerait la
// première (même motif que la liste du répertoire, KAN-103).
function getLatestRights(
  queryClient: QueryClient,
  holder: RightsHolder,
): Right[] | undefined {
  const pending = queryClient
    .getMutationCache()
    .findAll({ mutationKey: rightsKeys.set(), status: 'pending' })
    .sort((a, b) => a.mutationId - b.mutationId)
    .map((mutation) => mutation.state.variables as SetRightsVariables | undefined)
    .filter(
      (variables): variables is SetRightsVariables =>
        variables !== undefined && isSameHolder(variables.holder, holder),
    );

  return pending.at(-1)?.rights ?? readHolderRights(queryClient, holder);
}

// Donne ou retire un droit au Bureau, au Membre ou à une commission
// (KAN-114) : la liste complète part, calculée sur la dernière demandée.
export function useToggleRight() {
  const queryClient = useQueryClient();
  const { mutate } = useSetRights();

  return useCallback(
    (holder: RightsHolder, right: Right, granted: boolean) => {
      const rights = getLatestRights(queryClient, holder);

      if (rights) {
        mutate({ holder, rights: toggleRight(rights, right, granted) });
      }
    },
    [queryClient, mutate],
  );
}
