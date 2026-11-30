import { useMutation } from '@tanstack/react-query';

import { downloadBlob } from '@/lib/download-file';

import { downloadMassPptx } from '../api/download-mass-pptx';

export function useDownloadMassPptx(massId: number) {
  return useMutation({
    mutationFn: () => downloadMassPptx(massId),
    // Hors ligne, la génération est tentée quand même : son échec s'affiche
    // tout de suite au lieu d'un bouton qui tourne sans fin.
    networkMode: 'always',
    // Ici et non dans le composant : si l'écran est quitté pendant la
    // génération, le fichier est quand même téléchargé.
    onSuccess: ({ blob, filename }) => downloadBlob(blob, filename),
  });
}
