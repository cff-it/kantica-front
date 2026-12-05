import { useIsMutating } from '@tanstack/react-query';
import { Download } from 'lucide-react';

import { ActionButton } from '@/components/common/action-button';
import { cn } from '@/lib/utils';

import { useDownloadMassPptx } from '../hooks/use-download-mass-pptx';
import { useIsSlideActionPending } from '../hooks/use-mass-slide-actions';
import { massKeys } from '../keys';

type DownloadPptxButtonProps = {
  massUuid: string;
  className?: string;
};

// « Télécharger le PPTX » (KAN-19 ; « Générer le PPTX » jusqu'au lot 9) : un
// appui fait le fichier de la messe et le télécharge. Le bouton tourne pendant
// ce temps et refuse un second appui ; le succès ou l'échec s'affiche en toast
// (`useDownloadMassPptx`). Il attend aussi la fin des envois encore en route
// qui changent le fichier, qui serait sinon fait sans eux : composition (choix,
// ordre de chant ; revue de la PR de KAN-19) et choix sur les diapositives
// (KAN-128 : le fichier est fait des diapositives enregistrées).
export function DownloadPptxButton({
  massUuid,
  className,
}: DownloadPptxButtonProps) {
  const download = useDownloadMassPptx(massUuid);
  const composing =
    useIsMutating({ mutationKey: massKeys.composition(massUuid) }) > 0;
  const slideActionPending = useIsSlideActionPending(massUuid);
  const busy = download.isPending || composing || slideActionPending;

  const start = () => {
    if (busy) {
      return;
    }

    download.mutate();
  };

  return (
    <ActionButton
      type="button"
      loading={busy}
      onClick={start}
      className={cn('gap-2.5', className)}
    >
      {busy ? null : <Download aria-hidden className="size-5" />}
      Télécharger le PPTX
    </ActionButton>
  );
}
