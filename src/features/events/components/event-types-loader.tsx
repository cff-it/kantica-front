import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';

import { useEventTypes } from '../hooks/use-event-types';
import type { EventType } from '../types';

type EventTypesLoaderProps = {
  children: (types: EventType[]) => ReactNode;
};

// Charge les types d'événements des réglages : chargement, refus (403) ou
// erreur avec « Réessayer ». Une fois affiché, le formulaire le reste, même si
// un rechargement échoue : la saisie ne doit pas se perdre.
export function EventTypesLoader({ children }: EventTypesLoaderProps) {
  const types = useEventTypes();

  if (types.data) {
    return children(types.data);
  }

  if (types.isError) {
    if (isForbiddenError(types.error)) {
      return (
        <p role="alert" className="py-6 text-center text-destructive">
          Vous n'avez pas accès aux types d'événements.
        </p>
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 py-6 text-center"
      >
        <p className="text-destructive">
          Impossible de charger les types d'événements.
        </p>
        <Button
          variant="outline"
          className="h-12 rounded-xl px-5 text-base font-semibold"
          onClick={() => void types.refetch()}
        >
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <p role="status" className="py-6 text-center text-muted-foreground">
      Chargement des types…
    </p>
  );
}
