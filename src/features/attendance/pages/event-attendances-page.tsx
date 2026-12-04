import { useParams } from 'react-router';

import { EventAttendances } from '../components/event-attendances';
import { EventAttendancesLoader } from '../components/event-attendances-loader';
import { EventNotFound } from '../components/event-not-found';
import { parseEventId } from '../utils';

// Saisie des présences (droit « saisir les présences », KAN-114), maquettes
// 04-Presence-et-classements/01-Saisie-presences. `key` repart d'un état neuf
// quand on passe d'un événement à un autre.
export function EventAttendancesPage() {
  const eventId = parseEventId(useParams().id);

  if (eventId === undefined) {
    return <EventNotFound />;
  }

  return (
    <EventAttendancesLoader key={eventId} id={eventId}>
      {(attendance) => (
        <EventAttendances eventId={eventId} attendance={attendance} />
      )}
    </EventAttendancesLoader>
  );
}
