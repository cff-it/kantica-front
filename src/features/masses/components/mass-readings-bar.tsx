import { BookOpen } from 'lucide-react';
import { useId, useState } from 'react';

import { ActionButton } from '@/components/common/action-button';

import { useFetchMassReadings } from '../hooks/use-mass-readings';
import { hasReadingContent } from '../readings';
import type { MassComposition } from '../types';
import { ReplaceReadingsDialog } from './replace-readings-dialog';

// « Lectures du jour » (KAN-109), au-dessus de la composition : les lectures de
// la messe viennent de l'AELF, récupérées à la création ou ici. Sans lecture
// encore, le bouton les récupère ; avec, il demande d'abord confirmation (leur
// texte sera remplacé). Rien sans élément qui reçoive une lecture. Les échecs
// (AELF muette, jour sans lecture) s'affichent en notification ; le bouton
// reste pour réessayer.
export function MassReadingsBar({ mass }: { mass: MassComposition }) {
  const titleId = useId();
  const fetchReadings = useFetchMassReadings(mass.uuid);
  const [confirming, setConfirming] = useState(false);

  if (!mass.parts.some((part) => part.reading !== null)) {
    return null;
  }

  const fetched = hasReadingContent(mass.parts);

  const start = () => {
    if (fetched) {
      setConfirming(true);

      return;
    }

    fetchReadings.mutate();
  };

  return (
    <section
      aria-labelledby={titleId}
      className="mb-4 flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between lg:mb-5"
    >
      <div className="flex min-w-0 items-start gap-3">
        <BookOpen aria-hidden className="mt-0.5 size-5 shrink-0 text-link" />
        <div className="min-w-0">
          <h2 id={titleId} className="font-sans text-base font-semibold">
            Lectures du jour
          </h2>
          <p className="text-sm text-muted-foreground">
            {fetched
              ? "Récupérées de l'AELF : une nouvelle récupération remplace leur texte."
              : "Pas encore récupérées de l'AELF."}
          </p>
        </div>
      </div>
      <ActionButton
        type="button"
        variant={fetched ? 'outline' : 'default'}
        loading={fetchReadings.isPending}
        onClick={start}
        className="h-11 shrink-0 sm:w-auto sm:px-4"
      >
        Récupérer les lectures du jour
      </ActionButton>
      <ReplaceReadingsDialog
        open={confirming}
        pending={fetchReadings.isPending}
        onOpenChange={setConfirming}
        onConfirm={() =>
          fetchReadings.mutate(undefined, {
            onSettled: () => setConfirming(false),
          })
        }
      />
    </section>
  );
}
