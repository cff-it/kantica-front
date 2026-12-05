import { useLocation, useParams } from 'react-router';

import { parseUuid } from '@/lib/uuid';

import { EventDetailView } from '../components/event-detail-view';
import { EventLoader } from '../components/event-loader';
import { EventNotFound } from '../components/event-not-found';
import { readEventsListPath } from '../utils';

// Fiche d'un événement (`/events/:uuid`, KAN-118), pour tous les rôles. Une
// adresse qui n'est pas un UUID affiche « introuvable » sans appel au back.
// Le retour mène à la liste quittée (`state.from`), sinon à « À venir ».
export function EventPage() {
  const uuid = parseUuid(useParams().uuid);
  const listPath = readEventsListPath(useLocation().state);

  if (uuid === null) {
    return <EventNotFound />;
  }

  return (
    <EventLoader key={uuid} uuid={uuid}>
      {(event) => <EventDetailView event={event} listPath={listPath} />}
    </EventLoader>
  );
}
