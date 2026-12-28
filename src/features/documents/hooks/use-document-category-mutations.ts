import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteDocumentCategory } from '../api/delete-document-category';
import { saveDocumentCategory } from '../api/save-document-category';
import { documentKeys } from '../keys';

// Ajout ou nouveau nom d'une catégorie : les documents la portent, tout est
// relu.
export function useSaveDocumentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveDocumentCategory,
    networkMode: 'always',
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: documentKeys.all }),
  });
}

export function useDeleteDocumentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteDocumentCategory,
    networkMode: 'always',
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: documentKeys.categories() }),
  });
}
