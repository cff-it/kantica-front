import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteSongScore } from '../api/delete-song-score';
import { updateSongScore } from '../api/update-song-score';
import { uploadSongScore } from '../api/upload-song-score';
import { songKeys } from '../keys';

// Dépôt, masquage et retrait d'une partition (KAN-100, admin). Chacun recharge
// `songKeys.all` : le bouton « Partition » du répertoire et la fiche suivent.
// `networkMode: 'always'` : hors ligne, l'échec s'affiche tout de suite.
export function useUploadSongScore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadSongScore,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}

export function useUpdateSongScore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSongScore,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}

export function useDeleteSongScore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSongScore,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
  });
}
