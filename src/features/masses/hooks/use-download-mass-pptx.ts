import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { downloadBlob } from '@/lib/download-file';

import { downloadMassPptx } from '../api/download-mass-pptx';
import { getPptxErrorMessage } from '../program';

export function useDownloadMassPptx(massUuid: string) {
  return useMutation({
    mutationFn: () => downloadMassPptx(massUuid),
    // Hors ligne, le téléchargement est tenté quand même : son échec s'affiche
    // tout de suite au lieu d'un bouton qui tourne sans fin.
    networkMode: 'always',
    // Ici et non dans le composant : si l'écran est quitté pendant le
    // téléchargement, le fichier est quand même enregistré, et le succès ou
    // l'échec s'affiche quand même (les rappels de `mutate` ne sont plus
    // appelés une fois le composant démonté ; revue de la PR).
    onSuccess: ({ blob, filename }) => {
      downloadBlob(blob, filename);
      toast.success('PPTX téléchargé.');
    },
    onError: (error) => toast.error(getPptxErrorMessage(error)),
  });
}
