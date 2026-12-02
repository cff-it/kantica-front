import { useId } from 'react';
import { toast } from 'sonner';

import { getCompositionErrorMessage } from '../composition';
import { useUpdateMassPart } from '../hooks/use-mass-parts';
import type { MassPart } from '../types';

type MassPartProjectToggleProps = {
  massUuid: string;
  part: MassPart;
};

// « Projeter » (KAN-112) : une annonce, une prière ou une antienne a ses
// diapositives dans le PPTX, au choix (décochée par défaut). Enregistrée dès
// l'appui ; l'aperçu du programme suit.
export function MassPartProjectToggle({
  massUuid,
  part,
}: MassPartProjectToggleProps) {
  const update = useUpdateMassPart(massUuid);
  const hintId = useId();

  return (
    <div>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 rounded-lg text-base font-semibold has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-disabled:cursor-default">
        <input
          type="checkbox"
          checked={part.projected}
          disabled={update.isPending}
          aria-describedby={hintId}
          onChange={(event) =>
            update.mutate(
              { partId: part.id, input: { projected: event.target.checked } },
              {
                onError: (error) =>
                  toast.error(
                    getCompositionErrorMessage(
                      error,
                      'projected',
                      "Impossible d'enregistrer « Projeter ». Réessayez.",
                    ),
                  ),
              },
            )
          }
          className="size-5 accent-primary"
        />
        Projeter
      </label>
      <p id={hintId} className="pl-8 text-sm text-muted-foreground">
        Son texte aura sa diapositive dans le PPTX, sous son libellé.
      </p>
    </div>
  );
}
