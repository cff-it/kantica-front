import { useState } from 'react';

import { useCurrentUser } from '@/features/auth';
import { getFullName } from '@/lib/names';
import { hasAnyRole } from '@/lib/roles';

import type { MassComposition } from '../types';
import { MassAnimatorsDialog } from './mass-animators-dialog';

// Ligne « Animation » de la composition (KAN-26, non maquettée, décision du
// cadrage du 1er décembre 2026) : les membres qui animent la messe (rôle de
// messe « Animation », compté par le Top 3 de l'animation). La secrétaire et
// l'admin les choisissent (« Choisir », puis « Modifier ») ; un membre ne voit
// la ligne que si des animateurs sont choisis.
export function MassAnimators({ mass }: { mass: MassComposition }) {
  const { data: user } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const animators = mass.animators ?? [];
  const canEdit = hasAnyRole(user, ['admin', 'secretaire']);

  if (animators.length === 0 && !canEdit) {
    return null;
  }

  return (
    <div className="mt-1 flex items-start justify-between gap-3 lg:mt-2 lg:justify-start lg:gap-4">
      <p className="min-w-0 py-2.5 text-base wrap-anywhere lg:text-lg">
        <span className="font-semibold">Animation : </span>
        <span className="text-muted-foreground">
          {animators.length > 0
            ? animators.map((animator) => getFullName(animator)).join(', ')
            : 'à choisir'}
        </span>
      </p>
      {canEdit ? (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={
              animators.length > 0
                ? "Modifier l'animation de la messe"
                : "Choisir l'animation de la messe"
            }
            className="-mr-1 inline-flex h-11 shrink-0 items-center rounded-lg px-1 text-base font-semibold text-link outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 lg:mr-0 lg:text-lg"
          >
            {animators.length > 0 ? 'Modifier' : 'Choisir'}
          </button>
          <MassAnimatorsDialog
            open={open}
            onOpenChange={setOpen}
            massUuid={mass.uuid}
            animators={animators}
          />
        </>
      ) : null}
    </div>
  );
}
