import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { getMassEditPath } from '@/lib/paths';

type SlidesEmptyProps = {
  massUuid: string;
  // Grand écran (KAN-126) : « Nouvelle diapositive », avant « Modifier la
  // messe ».
  actions?: ReactNode;
  ref?: Ref<HTMLDivElement>;
};

// Messe sans diapositive (KAN-124) : rien à projeter dans la messe, ou toutes
// les diapositives supprimées (KAN-126 ; « Annuler » ou « Réinitialiser les
// diapositives » les remettent).
export function SlidesEmpty({ massUuid, actions, ref }: SlidesEmptyProps) {
  return (
    <div ref={ref} className="flex flex-col items-center gap-4 py-12 text-center">
      <p className="text-muted-foreground">
        Aucune diapositive pour l'instant. Choisissez un chant et ses strophes
        dans la messe, ou cochez « Projeter » sur une annonce ou une prière.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {actions}
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-xl px-5 text-base font-semibold"
        >
          <Link to={getMassEditPath(massUuid)}>Modifier la messe</Link>
        </Button>
      </div>
    </div>
  );
}
