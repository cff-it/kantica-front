import { useQuery } from '@tanstack/react-query';

import { getDocument } from '../api/get-document';
import { documentKeys } from '../keys';

// L'adresse signée du PDF d'un brouillon ne vaut que 10 minutes : une page
// laissée ouverte la renouvelle avant.
const FILE_URL_REFRESH_MS = 5 * 60_000;

// `fresh` : relu à chaque ouverture, même récent dans le cache (éditeur).
export function useDocument(uuid: string, fresh = false) {
  return useQuery({
    queryKey: documentKeys.detail(uuid),
    queryFn: () => getDocument(uuid),
    networkMode: 'always',
    refetchOnMount: fresh ? 'always' : true,
    refetchInterval: (query) =>
      query.state.data?.file ? FILE_URL_REFRESH_MS : false,
  });
}
