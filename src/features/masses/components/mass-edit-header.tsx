import { ChevronLeft, Presentation } from 'lucide-react';
import { Link } from 'react-router';

import { SegmentedControl } from '@/components/common/segmented-control';
import { Button } from '@/components/ui/button';
import {
  getMassPath,
  getMassSlidesPath,
  type MassEditView,
} from '@/lib/paths';

import { formatMassShortDate, getReadyPartsLabel } from '../composition';
import type { MassComposition } from '../types';
import { formatMassTime } from '../utils';
import { CycleBadge } from './cycle-badge';
import { GeneratePptxButton } from './generate-pptx-button';
import { MassAnimators } from './mass-animators';
import { MassStatusBadge } from './mass-status-badge';
import { MassStatusButton } from './mass-status-button';
import { SeasonBadge } from './season-badge';
import { ShareProgramButton } from './share-program-button';

const VIEW_OPTIONS = [
  { value: 'composition', label: 'Composition' },
  { value: 'preview', label: 'Aperçu' },
] as const;

type MassEditHeaderProps = {
  mass: MassComposition;
  view: MassEditView;
  onViewChange: (view: MassEditView) => void;
};

// En-tête de la modification d'une messe (KAN-105), repris de celui de la
// composition (maquettes 03-Composition-messe) : retour au programme en lecture,
// avancement (« 6 / 7 parties prêtes », en haut à droite sous `lg`, à la suite de
// la date dès `lg`), nom, date, badges et animation (KAN-26). Puis les actions :
// statut du programme (KAN-110), diapositives enregistrées (KAN-124), partage
// (KAN-11 ; icône en haut à droite sous `lg`) et PPTX (KAN-19, dès `lg` ; sous
// `lg`, fixé en bas de l'aperçu). Enfin les deux vues : la composition, et
// l'aperçu du programme, qui remplace l'ancien écran « Programme » (KAN-5).
export function MassEditHeader({ mass, view, onViewChange }: MassEditHeaderProps) {
  const ready = getReadyPartsLabel(mass.parts);

  return (
    <header className="pb-4 lg:pb-6">
      <div className="-mt-3 flex items-center justify-between gap-4 lg:-mt-3.5">
        <Link
          to={getMassPath(mass.uuid)}
          className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-6 lg:size-5" />
          <span className="max-lg:sr-only">Programme</span>
        </Link>
        <div className="flex items-center gap-1 lg:hidden">
          <p className="text-base font-semibold text-muted-foreground">{ready}</p>
          <ShareProgramButton program={mass} variant="mobile" />
        </div>
      </div>
      <h1 className="mt-1 min-w-0 text-[28px] leading-tight wrap-anywhere lining-nums lg:mt-0 lg:text-4xl lg:leading-tight">
        <span className="sr-only">Modifier · </span>
        {mass.liturgical_name ?? 'Messe sans nom'}
      </h1>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-base text-muted-foreground lg:mt-2.5 lg:text-lg">
        <span>
          {formatMassShortDate(mass.date)}
          {mass.time ? ` · ${formatMassTime(mass.time)}` : ''}
        </span>
        <SeasonBadge season={mass.liturgical_season} />
        {mass.prayer_cycle ? <CycleBadge cycle={mass.prayer_cycle} /> : null}
        <MassStatusBadge status={mass.status} />
        <span className="hidden lg:inline">· {ready}</span>
      </div>
      <MassAnimators mass={mass} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <MassStatusButton massUuid={mass.uuid} status={mass.status} />
        <Button
          asChild
          variant="outline"
          className="h-11 gap-2 rounded-xl px-5 text-base font-semibold text-link"
        >
          <Link to={getMassSlidesPath(mass.uuid)}>
            <Presentation aria-hidden className="size-5" />
            Diapositives
          </Link>
        </Button>
        <div className="hidden lg:contents">
          <ShareProgramButton program={mass} variant="web" />
          <GeneratePptxButton
            massUuid={mass.uuid}
            className="h-11 w-auto gap-2 px-5"
          />
        </div>
      </div>
      <SegmentedControl
        name="mass-edit-view"
        legend="Vue de la messe"
        options={VIEW_OPTIONS}
        value={view}
        onChange={onViewChange}
        className="mt-5 lg:max-w-md"
      />
    </header>
  );
}
