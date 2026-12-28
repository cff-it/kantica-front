import { useQuery } from '@tanstack/react-query';

import { getDocumentCategories } from '../api/get-document-categories';
import { documentKeys } from '../keys';

export function useDocumentCategories() {
  return useQuery({
    queryKey: documentKeys.categories(),
    queryFn: getDocumentCategories,
    networkMode: 'always',
  });
}
