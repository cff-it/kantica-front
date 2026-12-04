import { ChevronLeft, RotateCcw } from 'lucide-react';
import { useState } from 'react';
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
import { ResetSlidesDialog } from './reset-slides-dialog';

type MassSlidesHeaderProps = {
  mass: MassComposition;
  // Nombre de diapositives, `null` tant qu'elles ne sont pas lues.
  count: number | null;
  // « Réinitialiser les diapositives » : grand écran seulement (consultation
  // seule sur mobile).
  canReset: boolean;
};

// En-tête des diapositives d'une messe (KAN-124) : retour à la modification
// (chevron seul sous `lg`), « Diapositives », la messe (nom, date, heure) et le
// nombre de diapositives ; dès `lg`, « Réinitialiser les diapositives », après
// confirmation.
export function MassSlidesHeader({ mass, count, canReset }: MassSlidesHeaderProps) {
  const [confirming, setConfirming] = useState(false);
  const reset = useResetMassSlides(mass.uuid);
  const pending = useIsSlideActionPending(mass.uuid);
  const returnFocus = useReturnFocus();

  return (
    <header className="pb-4 lg:pb-6">
      <Link
        to={getMassEditPath(mass.uuid)}
        className="-mt-3 -ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:-mt-3.5"
      >
        <ChevronLeft aria-hidden className="size-6 lg:size-5" />
        <span className="max-lg:sr-only">Modifier la messe</span>
      </Link>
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
