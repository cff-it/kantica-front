import { useParams } from 'react-router';

import { parseUuid } from '@/lib/uuid';

import { EventAttendances } from '../components/event-attendances';
import { EventAttendancesLoader } from '../components/event-attendances-loader';
import { EventNotFound } from '../components/event-not-found';

// Saisie des présences (`/events/:uuid/attendances`, droit « saisir les
// présences », KAN-114), maquettes 04-Presence-et-classements/01-Saisie-presences,
// ouverte depuis la fiche de l'événement ou l'onglet « À saisir » (KAN-118).
// Une adresse qui n'est pas un UUID affiche « introuvable » sans appel au back.
// `key` repart d'un état neuf quand on passe d'un événement à un autre.
export function EventAttendancesPage() {
  const uuid = parseUuid(useParams().uuid);

  if (uuid === null) {
    return <EventNotFound />;
  }

  return (
    <EventAttendancesLoader key={uuid} uuid={uuid}>
      {(attendance) => <EventAttendances uuid={uuid} attendance={attendance} />}
    </EventAttendancesLoader>
  );
}
