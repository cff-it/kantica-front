import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { getMassPath } from '@/lib/paths';

import { formatProgramDate } from '../program';
import type { MassProgram } from '../types';
import { GeneratePptxButton } from './generate-pptx-button';
import { MassStatusBadge } from './mass-status-badge';
import { MassStatusButton } from './mass-status-button';
import { ShareProgramButton } from './share-program-button';

const UNNAMED_MASS = 'Messe sans nom';

// En-tête du programme sous `lg` (maquette mobile 04-Previsualisation-PPTX) :
// barre collée en haut (retour à la composition, « Programme », partage du
// programme, KAN-11), puis le nom de la messe, « Dim. 29 nov. · Année B », le
// statut du programme et son changement (KAN-110).
export function MassProgramMobileHeader({ program }: { program: MassProgram }) {
  return (
    <>
      {/* `-mx-4 -mt-6` : la barre déborde du `px-4 py-6` de `AppLayout` et
          touche le haut et les bords de l'écran. */}
      <div className="sticky top-0 z-20 -mx-4 -mt-6 grid h-16 grid-cols-[2.75rem_1fr_2.75rem] items-center border-b bg-background px-3">
        <Link
          to={getMassPath(program.id)}
          aria-label="Retour à la composition"
          className="grid size-11 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-6" />
        </Link>
        <p aria-hidden className="text-center text-lg font-semibold">
          Programme
        </p>
        <ShareProgramButton program={program} variant="mobile" />
      </div>
      <header className="px-1 pt-4">
        <h1 className="text-[28px] leading-tight wrap-anywhere lining-nums">
          <span className="sr-only">Programme · </span>
          {program.liturgical_name ?? UNNAMED_MASS}
        </h1>
        <p className="text-base text-muted-foreground">
          {formatProgramDate(program.date, program.prayer_cycle)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <MassStatusBadge status={program.status} />
          <MassStatusButton massId={program.id} status={program.status} />
        </div>
      </header>
    </>
  );
}

// En-tête du programme dès `lg` (maquette web 04-Previsualisation-PPTX) :
// retour « Composition », « Programme · 1er dimanche de l'Avent », la date, le
// cycle et le statut (KAN-110), puis le changement de statut, « Partager le
// programme » (KAN-11) et « Générer le PPTX » à droite.
export function MassProgramWebHeader({ program }: { program: MassProgram }) {
  return (
    <header className="flex items-end justify-between gap-6 pb-6">
      <div className="min-w-0">
        <Link
          to={getMassPath(program.id)}
          className="-mt-3.5 -ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-5" />
          Composition
        </Link>
        <h1 className="-mt-2 text-4xl leading-tight wrap-anywhere lining-nums">
          Programme · {program.liturgical_name ?? UNNAMED_MASS}
        </h1>
        <p className="mt-0.5 flex flex-wrap items-center gap-3 text-base text-muted-foreground">
          {formatProgramDate(program.date, program.prayer_cycle)}
          <MassStatusBadge status={program.status} />
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <MassStatusButton massId={program.id} status={program.status} />
        <ShareProgramButton program={program} variant="web" />
        <GeneratePptxButton massId={program.id} className="h-11 w-auto gap-2 px-5" />
      </div>
    </header>
  );
}
