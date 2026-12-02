import { useIsMutating } from '@tanstack/react-query';
import { Download } from 'lucide-react';

import { ActionButton } from '@/components/common/action-button';
import { cn } from '@/lib/utils';

import { useDownloadMassPptx } from '../hooks/use-download-mass-pptx';
import { massKeys } from '../keys';

type GeneratePptxButtonProps = {
  massUuid: string;
  className?: string;
};

// « Générer le PPTX » (KAN-19) : un appui génère et télécharge le fichier de la
// messe. Le bouton tourne pendant la génération et refuse un second appui ; le
// succès ou l'échec s'affiche en toast (`useDownloadMassPptx`). Il attend
// aussi la fin des envois de la composition encore en route (choix, ordre de
// chant) : le fichier serait sinon généré sans eux (revue de la PR).
export function GeneratePptxButton({ massUuid, className }: GeneratePptxButtonProps) {
  const download = useDownloadMassPptx(massUuid);
  const saving =
    useIsMutating({ mutationKey: massKeys.composition(massUuid) }) > 0;
  const busy = download.isPending || saving;

  const generate = () => {
    if (busy) {
      return;
    }

    download.mutate();
  };

  return (
    <ActionButton
      type="button"
      loading={busy}
      onClick={generate}
      className={cn('gap-2.5', className)}
    >
      {busy ? null : <Download aria-hidden className="size-5" />}
      Générer le PPTX
    </ActionButton>
  );
}
