import { ChevronLeft, MonitorPlay, RotateCcw } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { getMassEditPath } from '@/lib/paths';

import { formatMassShortDate } from '../composition';
import {
  useIsSlideActionPending,
  useResetMassSlides,
} from '../hooks/use-mass-slide-actions';
import type { MassComposition } from '../types';
import { formatMassTime } from '../utils';
import { DownloadPptxButton } from './download-pptx-button';
import { ResetSlidesDialog } from './reset-slides-dialog';

type MassSlidesHeaderProps = {
  mass: MassComposition;
  // Nombre de diapositives, `null` tant qu'elles ne sont pas lues.
  count: number | null;
  // « Réinitialiser les diapositives » : grand écran seulement (consultation
  // seule sur mobile).
  canReset: boolean;
  // « Projeter » (KAN-128), avec le bouton qui l'a demandé (focus rendu à la
  // fin) ; `null` sans diapositive à projeter.
  onProject: ((opener: HTMLElement) => void) | null;
  // « Télécharger le PPTX » dans l'en-tête : grand écran (fixé en bas sur
  // mobile, comme l'aperçu du programme).
  showDownload: boolean;
  // KAN-125 : enregistre les retouches en attente avant le téléchargement.
  prepareDownload?: () => Promise<void>;
  // KAN-125, grand écran : état de l'enregistrement, « Annuler » et
  // « Rétablir », à droite du retour.
  editorControls?: ReactNode;
};

// En-tête des diapositives d'une messe (KAN-124) : retour à la modification
// (chevron seul sous `lg`), « Diapositives », la messe (nom, date, heure) et le
// nombre de diapositives ; « Projeter » (KAN-128) ; dès `lg`, « Réinitialiser
// les diapositives » (après confirmation) et « Télécharger le PPTX », et, en
// haut à droite, l'état de l'enregistrement, « Annuler » et « Rétablir »
// (KAN-125).
export function MassSlidesHeader({
  mass,
  count,
  canReset,
  onProject,
  showDownload,
  prepareDownload,
  editorControls,
}: MassSlidesHeaderProps) {
  const [confirming, setConfirming] = useState(false);
  const reset = useResetMassSlides(mass.uuid);
  const pending = useIsSlideActionPending(mass.uuid);
  const returnFocus = useReturnFocus();

  return (
    <header className="pb-4 lg:pb-6">
      <div className="-mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 lg:-mt-3.5">
        <Link
          to={getMassEditPath(mass.uuid)}
          className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-6 lg:size-5" />
          <span className="max-lg:sr-only">Modifier la messe</span>
        </Link>
        {editorControls}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="mt-1 text-[28px] leading-tight lg:mt-0 lg:text-4xl lg:leading-tight">
            Diapositives
          </h1>
          <p className="mt-1 text-base wrap-anywhere text-muted-foreground lining-nums lg:mt-2 lg:text-lg">
            {mass.liturgical_name ?? 'Messe sans nom'} ·{' '}
            {formatMassShortDate(mass.date)}
            {mass.time ? ` · ${formatMassTime(mass.time)}` : ''}
            {count === null
              ? ''
              : ` · ${count} diapositive${count > 1 ? 's' : ''}`}
          </p>
        </div>
        {canReset || onProject || showDownload ? (
          <div className="flex flex-wrap gap-3">
            {canReset ? (
              <Button
                type="button"
                variant="outline"
                aria-disabled={pending || undefined}
                onClick={(event) => {
                  if (!pending) {
                    returnFocus.remember(event.currentTarget);
                    setConfirming(true);
                  }
                }}
                className="h-11 gap-2 rounded-xl px-5 text-base font-semibold aria-disabled:opacity-60"
              >
                <RotateCcw aria-hidden className="size-5" />
                Réinitialiser les diapositives
              </Button>
            ) : null}
            {onProject ? (
              <Button
                type="button"
                variant="outline"
                onClick={(event) => onProject(event.currentTarget)}
                className="h-11 gap-2 rounded-xl px-5 text-base font-semibold"
              >
                <MonitorPlay aria-hidden className="size-5" />
                Projeter
              </Button>
            ) : null}
            {showDownload ? (
              <DownloadPptxButton
                massUuid={mass.uuid}
                prepare={prepareDownload}
                className="h-11 w-auto gap-2 px-5"
              />
            ) : null}
          </div>
        ) : null}
      </div>
      <ResetSlidesDialog
        open={confirming}
        pending={reset.isPending}
        onOpenChange={setConfirming}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        onConfirm={() =>
          reset.mutate(undefined, { onSettled: () => setConfirming(false) })
        }
      />
    </header>
  );
}
