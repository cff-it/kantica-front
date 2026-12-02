import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { useSongCategories, type SongCategory } from '@/features/songs';
import { isForbiddenError } from '@/lib/api-errors';

import { useMassStructure } from '../hooks/use-mass-structure';
import type { MassStructureElement } from '../types';

type MassStructureLoaderProps = {
  children: (structure: MassStructureElement[], categories: SongCategory[]) => ReactNode;
};

// Chargement de la structure des messes et des catégories de l'ordinaire
// (KAN-107). Le formulaire ne s'ouvre que sur une structure relue à
// l'ouverture (`isFetchedAfterMount`) : il ne lit ses valeurs qu'au montage, et
// l'envoi est complet. Une fois ouvert, il n'est plus démonté par un
// rechargement.
export function MassStructureLoader({ children }: MassStructureLoaderProps) {
  const structure = useMassStructure({ fresh: true });
  const categories = useSongCategories();
  const failed = structure.isError || categories.isError;

  if (structure.data && structure.isFetchedAfterMount && categories.data) {
    return children(
      structure.data,
      categories.data.filter((category) => category.family === 'ordinary'),
    );
  }

  if (!failed) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement de la structure…
      </p>
    );
  }

  const forbidden =
    isForbiddenError(structure.error) || isForbiddenError(categories.error);

  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
      <p className="text-destructive">
        {forbidden
          ? "Votre compte n'a pas accès aux réglages des messes."
          : 'Impossible de charger la structure des messes.'}
      </p>
      {forbidden ? null : (
        <Button
          variant="outline"
          className="h-12 rounded-xl px-5 text-base font-semibold"
          onClick={() => {
            if (structure.isError) {
              void structure.refetch();
            }

            if (categories.isError) {
              void categories.refetch();
            }
          }}
        >
          Réessayer
        </Button>
      )}
    </div>
  );
}
