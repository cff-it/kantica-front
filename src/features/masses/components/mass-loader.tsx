import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { useMass } from '../hooks/use-mass';
import type { MassComposition } from '../types';
import { MassNotFound } from './mass-not-found';

type MassLoaderProps = {
  uuid: string;
  children: (mass: MassComposition) => ReactNode;
};

// Chargement de la messe composée : chargement, messe introuvable (404), refus
// (403, compte sans rôle) et autres erreurs avec « Réessayer ». Une fois la
// messe affichée, un rechargement en arrière-plan qui échoue ne la retire pas,
// sauf s'il répond 404 : la messe a été supprimée entre-temps (constaté en
// retirant un cantique d'une messe supprimée ailleurs).
export function MassLoader({ uuid, children }: MassLoaderProps) {
  const mass = useMass(uuid);

  if (mass.isError && isNotFoundError(mass.error)) {
    return <MassNotFound />;
  }

  if (mass.data) {
    return children(mass.data);
  }

  if (mass.isPending) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement de la messe…
      </p>
    );
  }

  const forbidden = isForbiddenError(mass.error);

  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
      <p className="text-destructive">
        {forbidden
          ? "Votre compte n'a pas accès aux messes."
          : 'Impossible de charger la messe.'}
      </p>
      {forbidden ? null : (
        <Button
          variant="outline"
          className="h-12 rounded-xl px-5 text-base font-semibold"
          onClick={() => void mass.refetch()}
        >
          Réessayer
        </Button>
      )}
    </div>
  );
}
