import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { paths } from '@/lib/paths';

import { formatMassShortDate, getReadyPartsLabel } from '../composition';
import type { MassComposition } from '../types';
import { CycleBadge } from './cycle-badge';
import { MassAnimators } from './mass-animators';
import { MassStatusBadge } from './mass-status-badge';
import { MassStatusButton } from './mass-status-button';
import { PreviewProgramButton } from './preview-program-link';
import { SeasonBadge } from './season-badge';

// En-tête de la composition (maquettes 03-Composition-messe) : retour aux
// messes, avancement (« 6 / 7 parties prêtes », en haut à droite sous `lg`, à
// la suite de la date dès `lg`), nom liturgique, date courte, badges du temps
// et du cycle, le statut du programme (KAN-110), puis la ligne « Animation »
// (KAN-26). « Prévisualiser le programme » (KAN-5) et le changement de statut
// sont à droite du nom dès `lg` ; sous `lg`, l'aperçu est fixé en bas de l'écran
// (`PreviewProgramBar`) et le changement de statut suit l'animation.
export function MassCompositionHeader({ mass }: { mass: MassComposition }) {
  const ready = getReadyPartsLabel(mass.parts);

  return (
    <header className="pb-4 lg:pb-6">
      <div className="-mt-3 flex items-center justify-between gap-4 lg:-mt-3.5">
        <Link
          to={paths.masses}
          className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-6 lg:size-5" />
          <span className="max-lg:sr-only">Messes</span>
        </Link>
        <p className="text-base font-semibold text-muted-foreground lg:hidden">
          {ready}
        </p>
      </div>
      <div className="flex items-center justify-between gap-6">
        <h1 className="mt-1 min-w-0 text-[28px] leading-tight wrap-anywhere lining-nums lg:mt-0 lg:text-4xl lg:leading-tight">
          {mass.liturgical_name ?? 'Messe sans nom'}
        </h1>
        <div className="hidden lg:-mt-2 lg:flex lg:items-center lg:gap-3">
          <MassStatusButton massId={mass.id} status={mass.status} />
          <PreviewProgramButton massId={mass.id} />
        </div>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-base text-muted-foreground lg:mt-2.5 lg:text-lg">
        <span>{formatMassShortDate(mass.date)}</span>
        <SeasonBadge season={mass.liturgical_season} />
        {mass.prayer_cycle ? <CycleBadge cycle={mass.prayer_cycle} /> : null}
        <MassStatusBadge status={mass.status} />
        <span className="hidden lg:inline">· {ready}</span>
      </div>
      <MassAnimators mass={mass} />
      <MassStatusButton
        massId={mass.id}
        status={mass.status}
        className="mt-3 lg:hidden"
      />
    </header>
  );
}
