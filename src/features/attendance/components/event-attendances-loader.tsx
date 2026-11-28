import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { useEventAttendances } from '../hooks/use-event-attendances';
import type { EventAttendance } from '../types';
import { EventNotFound } from './event-not-found';

type EventAttendancesLoaderProps = {
  id: number;
  children: (attendance: EventAttendance) => ReactNode;
};

// Charge la liste de saisie d'un événement et gère ce qui précède son
// affichage : chargement, événement introuvable (404), accès refusé (403) ou
// autre erreur avec « Réessayer ».
export function EventAttendancesLoader({
  id,
  children,
}: EventAttendancesLoaderProps) {
  const query = useEventAttendances(id);

  if (query.isPending) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        Chargement de la liste…
      </p>
    );
  }

  if (query.isError) {
    if (isNotFoundError(query.error)) {
      return <EventNotFound />;
    }

    if (isForbiddenError(query.error)) {
      return (
        <p role="alert" className="py-12 text-center text-destructive">
          Vous n'avez pas accès à la saisie des présences.
        </p>
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-12 text-center"
      >
        <p className="text-destructive">
          Impossible de charger la liste de saisie.
        </p>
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

  return children(query.data);
}
