import { useParams } from 'react-router';

import { parseUuid } from '@/lib/uuid';

import { EventDuesView } from '../components/event-dues-view';
import { EventLoader } from '../components/event-loader';
import { EventNotFound } from '../components/event-not-found';

// Tableau des cotisations d'un événement (`/events/:uuid/dues`, KAN-120),
// ouvert par « Suivre les cotisations » de sa fiche. Une adresse qui n'est
// pas un UUID affiche « introuvable » sans appel au back.
export function EventDuesPage() {
  const uuid = parseUuid(useParams().uuid);

  if (uuid === null) {
    return <EventNotFound />;
  }

  return (
    <EventLoader key={uuid} uuid={uuid}>
      {(event) => <EventDuesView event={event} />}
    </EventLoader>
  );
}
