import type { UseQueryResult } from '@tanstack/react-query';
import { Share } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

import type { PosterType } from '../poster';
import type { Ranking } from '../types';
import { SharePosterDialog } from './share-poster-dialog';

type SharePosterButtonProps = {
  initialType: PosterType;
  rankings: Record<PosterType, UseQueryResult<Ranking>>;
};

// Bouton de l'en-tête des classements (KAN-16) : « Partager » sous `lg`,
// « Partager l'affiche » dès `lg` (maquettes 03-Classements), à contour, avec
// l'icône de partage. Il ouvre la fenêtre de l'affiche.
export function SharePosterButton({
  initialType,
  rankings,
}: SharePosterButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label="Partager l'affiche"
        className="mt-2 h-11.5 shrink-0 gap-2 rounded-xl px-4 text-base font-semibold text-link lg:mt-4 lg:h-11 lg:px-5"
      >
        <Share aria-hidden className="size-5" />
        Partager<span className="max-lg:hidden"> l&apos;affiche</span>
      </Button>
      <SharePosterDialog
        open={open}
        onOpenChange={setOpen}
        initialType={initialType}
        rankings={rankings}
      />
    </>
  );
}
