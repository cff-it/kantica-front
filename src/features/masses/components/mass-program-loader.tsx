import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { useMassProgram } from '../hooks/use-mass-program';
import type { MassProgram } from '../types';
import { MassNotFound } from './mass-not-found';

type MassProgramLoaderProps = {
  uuid: string;
  children: (program: MassProgram) => ReactNode;
};

// Chargement du programme d'une messe (KAN-5), comme celui de la composition :
// chargement, messe introuvable (404, même après affichage : messe supprimée
// entre-temps), refus (403) et autres erreurs avec « Réessayer ».
export function MassProgramLoader({ uuid, children }: MassProgramLoaderProps) {
  const program = useMassProgram(uuid);

  if (program.isError && isNotFoundError(program.error)) {
    return <MassNotFound />;
  }

  if (program.data) {
    return children(program.data);
  }

  if (program.isPending) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement du programme…
      </p>
    );
  }

  const forbidden = isForbiddenError(program.error);

  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
      <p className="text-destructive">
        {forbidden
          ? "Votre compte n'a pas accès aux messes."
          : 'Impossible de charger le programme.'}
      </p>
      {forbidden ? null : (
        <Button
          variant="outline"
          className="h-12 rounded-xl px-5 text-base font-semibold"
          onClick={() => void program.refetch()}
        >
          Réessayer
        </Button>
      )}
    </div>
  );
}
