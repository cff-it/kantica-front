import { ChevronLeft, Pencil } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth';
import { getMassEditPath, paths } from '@/lib/paths';
import { hasRight } from '@/lib/rights';

import { getProgramParts } from '../reading';
import type { MassComposition } from '../types';
import { formatMassDateTime } from '../utils';
import { MassAnimators } from './mass-animators';
import { MassBadges } from './mass-badges';
import { MassFollow } from './mass-follow';
import { ShareProgramButton } from './share-program-button';

// Programme d'une messe en lecture pour un membre connecté (KAN-105) : le
// déroulé que lit le public (`MassFollow`, KAN-111), avec en plus le statut,
// l'animation (KAN-26), « Modifier », le partage et le texte des lectures. Un
// brouillon s'y lit aussi, avec un rappel : le public ne le voit pas.
// « Modifier » suit le droit « modifier les messes » et le choix de
// l'animation le droit « régler les messes » (KAN-114) : l'animation se
// choisit donc aussi d'ici, sans passer par la modification de la messe.
export function MassReading({ mass }: { mass: MassComposition }) {
  const { data: user } = useCurrentUser();
  const canEdit = hasRight(user, 'edit_masses');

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
          {formatMassDateTime(mass.date, mass.time)}
        </p>
        <h1 className="mt-1 text-[34px] leading-tight wrap-anywhere lining-nums lg:text-[44px] lg:leading-[1.15]">
          {mass.liturgical_name ?? 'Messe'}
        </h1>
        <MassBadges mass={mass} className="mt-3" />
        <MassAnimators mass={mass} />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {canEdit ? (
            <Button
              asChild
              className="h-11 gap-2 rounded-xl px-5 text-base font-semibold"
            >
              <Link to={getMassEditPath(mass.uuid)}>
                <Pencil aria-hidden className="size-5" />
                Modifier
              </Link>
            </Button>
          ) : null}
          <ShareProgramButton program={mass} variant="web" />
        </div>
        {mass.status === 'draft' ? (
          <p className="mt-4 rounded-xl bg-warning px-4 py-3 text-base text-warning-foreground">
            Brouillon : seuls les membres connectés voient ce programme.
            {canEdit
              ? ' Marquez-le comme prêt, dans « Modifier », pour le partager.'
              : null}
          </p>
        ) : null}
      </header>
      <MassFollow parts={getProgramParts(mass.parts)} />
    </article>
  );
}
