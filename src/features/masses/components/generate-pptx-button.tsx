import { useIsMutating } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { cn } from '@/lib/utils';

import { useDownloadMassPptx } from '../hooks/use-download-mass-pptx';
import { massKeys } from '../keys';
import { getPptxErrorMessage } from '../program';

type GeneratePptxButtonProps = {
  massId: number;
  className?: string;
};

// « Générer le PPTX » (KAN-19) : un appui génère et télécharge le fichier de la
// messe. Le bouton tourne pendant la génération et refuse un second appui ; un
// échec s'affiche en toast (messe sans cantique : la raison du back). Il attend
// aussi la fin des envois de la composition encore en route (choix, ordre de
// chant) : le fichier serait sinon généré sans eux (revue de la PR).
export function GeneratePptxButton({ massId, className }: GeneratePptxButtonProps) {
  const download = useDownloadMassPptx(massId);
  const saving =
    useIsMutating({ mutationKey: massKeys.composition(massId) }) > 0;
  const busy = download.isPending || saving;

  const generate = () => {
    if (busy) {
      return;
    }

    download.mutate(undefined, {
      onSuccess: () => toast.success('PPTX généré.'),
      onError: (error) => toast.error(getPptxErrorMessage(error)),
    });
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
