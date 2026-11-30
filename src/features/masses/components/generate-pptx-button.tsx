import { Download } from 'lucide-react';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { cn } from '@/lib/utils';

import { useDownloadMassPptx } from '../hooks/use-download-mass-pptx';
import { getPptxErrorMessage } from '../program';

type GeneratePptxButtonProps = {
  massId: number;
  className?: string;
};

// « Générer le PPTX » (KAN-19) : un appui génère et télécharge le fichier de la
// messe. Le bouton tourne pendant la génération et refuse un second appui ; un
// échec s'affiche en toast (messe sans cantique : la raison du back).
export function GeneratePptxButton({ massId, className }: GeneratePptxButtonProps) {
  const download = useDownloadMassPptx(massId);

  const generate = () => {
    if (download.isPending) {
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
      loading={download.isPending}
      onClick={generate}
      className={cn('gap-2.5', className)}
    >
      {download.isPending ? null : <Download aria-hidden className="size-5" />}
      Générer le PPTX
    </ActionButton>
  );
}
