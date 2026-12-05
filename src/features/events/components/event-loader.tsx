import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { useEvent } from '../hooks/use-event';
import type { EventDetail } from '../types';
import { EventNotFound } from './event-not-found';

type EventLoaderProps = {
  uuid: string;
  children: (event: EventDetail) => ReactNode;
};

// Charge la fiche d'un événement et gère ce qui précède son affichage :
// chargement, événement introuvable (404), accès refusé (403) ou autre erreur
// avec « Réessayer ». Une fiche déjà affichée le reste si un rechargement
// échoue ; un événement supprimé entre-temps (404) devient « introuvable ».
export function EventLoader({ uuid, children }: EventLoaderProps) {
  const query = useEvent(uuid);

  if (query.isError && isNotFoundError(query.error)) {
    return <EventNotFound />;
  }

  if (query.data) {
    return children(query.data);
  }

  if (query.isError) {
    if (isForbiddenError(query.error)) {
      return (
        <p role="alert" className="py-12 text-center text-destructive">
          Vous n'avez pas accès aux événements.
        </p>
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-12 text-center"
      >
        <p className="text-destructive">Impossible de charger l'événement.</p>
        <Button
          variant="outline"
          className="h-12 rounded-xl px-5 text-base font-semibold"
          onClick={() => void query.refetch()}
        >
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <p role="status" className="py-12 text-center text-muted-foreground">
      Chargement de l'événement…
    </p>
  );
}
