import { ChevronLeft, Pencil } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { getFullName } from '@/lib/names';
import { getMassEditPath, paths } from '@/lib/paths';

import { getProgramSongs } from '../reading';
import type { MassComposition } from '../types';
import { formatMassDate } from '../utils';
import { MassBadges } from './mass-badges';
import { PublicProgram } from './public-program';
import { ShareProgramButton } from './share-program-button';

// Programme d'une messe en lecture pour un membre connecté (KAN-105) : le
// programme que lit le public (`PublicProgram`), avec en plus le statut,
// l'animation (KAN-26), « Modifier » et le partage. Un brouillon s'y lit aussi,
// avec un rappel : le public ne le voit pas.
export function MassReading({ mass }: { mass: MassComposition }) {
  const date = formatMassDate(mass.date);
  const animators = mass.animators ?? [];

  return (
    <article className="mx-auto w-full max-w-190">
      <Link
        to={paths.masses}
        className="-mt-3 -ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:-mt-3.5"
      >
        <ChevronLeft aria-hidden className="size-6 lg:size-5" />
        Messes
      </Link>
      <header className="mt-1">
        <p className="text-base font-semibold text-muted-foreground">
          {date.charAt(0).toUpperCase() + date.slice(1)}
        </p>
        <h1 className="mt-1 text-[34px] leading-tight wrap-anywhere lining-nums lg:text-[44px] lg:leading-[1.15]">
          {mass.liturgical_name ?? 'Messe'}
        </h1>
        <MassBadges mass={mass} className="mt-3" />
        {animators.length > 0 ? (
          <p className="mt-3 text-base wrap-anywhere lg:text-lg">
            <span className="font-semibold">Animation : </span>
            <span className="text-muted-foreground">
              {animators.map((animator) => getFullName(animator)).join(', ')}
            </span>
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            asChild
            className="h-11 gap-2 rounded-xl px-5 text-base font-semibold"
          >
            <Link to={getMassEditPath(mass.uuid)}>
              <Pencil aria-hidden className="size-5" />
              Modifier
            </Link>
          </Button>
          <ShareProgramButton program={mass} variant="web" />
        </div>
        {mass.status === 'draft' ? (
          <p className="mt-4 rounded-xl bg-warning px-4 py-3 text-base text-warning-foreground">
            Brouillon : seuls les membres connectés voient ce programme.
            Marquez-le comme prêt, dans « Modifier », pour le partager.
          </p>
        ) : null}
      </header>
      <PublicProgram uuid={mass.uuid} parts={getProgramSongs(mass.parts)} />
    </article>
  );
}
