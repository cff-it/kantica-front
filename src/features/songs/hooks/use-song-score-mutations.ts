import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  isForbiddenError,
  isNotFoundError,
  isPayloadTooLargeError,
} from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { deleteSongScore } from '../api/delete-song-score';
import { updateSongScore } from '../api/update-song-score';
import { uploadSongScore } from '../api/upload-song-score';
import { songKeys } from '../keys';

// Message d'un échec sur une partition : droit retiré (403), chant ou partition
// disparus (404), envoi plus lourd que la limite d'un nginx, refusé avant le
// back (413), raison du back (422), sinon un nouvel essai.
function getScoreErrorMessage(error: unknown, fallback: string): string {
  if (isForbiddenError(error)) {
    return 'Vous n\'avez pas le droit de modifier les partitions.';
  }

  if (isNotFoundError(error)) {
    return 'Ce chant ou cette partition n\'existe plus.';
  }

  if (isPayloadTooLargeError(error)) {
    return 'La partition est trop lourde pour être envoyée : 10 Mo au plus.';
  }

  return getValidationMessage(error, 'file') ?? fallback;
}

// Dépôt, masquage et retrait d'une partition (KAN-100, admin). Chacun recharge
// `songKeys.all` : le bouton « Partition » du répertoire et la fiche suivent.
// `networkMode: 'always'` : hors ligne, l'échec s'affiche tout de suite. Les
// notifications sont posées ici et non par le formulaire : elles s'affichent
// même s'il est quitté pendant l'envoi (les rappels de `mutate` ne sont plus
// appelés une fois le composant démonté ; revue de la PR).
export function useUploadSongScore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadSongScore,
    networkMode: 'always',
    onSuccess: (score) => {
      toast.success(`Partition « ${score.name} » ajoutée.`);

      return queryClient.invalidateQueries({ queryKey: songKeys.all });
    },
    onError: (error) => {
      toast.error(
        getScoreErrorMessage(
          error,
          'Impossible d\'envoyer la partition. Réessayez.',
        ),
      );
    },
  });
}

export function useUpdateSongScore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSongScore,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: songKeys.all }),
    onError: (error) => {
      toast.error(
        getScoreErrorMessage(
          error,
          'Impossible de modifier la partition. Réessayez.',
        ),
      );
    },
  });
}

export function useDeleteSongScore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSongScore,
    networkMode: 'always',
    onSuccess: () => {
      toast.success('Partition retirée.');

      return queryClient.invalidateQueries({ queryKey: songKeys.all });
    },
    onError: (error) => {
      toast.error(
        getScoreErrorMessage(
          error,
          'Impossible de retirer la partition. Réessayez.',
        ),
      );
    },
  });
}
