import { useParams } from 'react-router';

import { parseUuid } from '@/lib/uuid';

import { EventLoader } from '../components/event-loader';
import { EventNotFound } from '../components/event-not-found';
import { EventSubscriptionsView } from '../components/event-subscriptions-view';

// Liste des inscrits d'un événement (`/events/:uuid/subscriptions`, KAN-119),
// ouverte par « Voir les inscrits » de sa fiche. Une adresse qui n'est pas un
// UUID affiche « introuvable » sans appel au back.
export function EventSubscriptionsPage() {
  const uuid = parseUuid(useParams().uuid);

  if (uuid === null) {
    return <EventNotFound />;
  }

  return (
    <EventLoader key={uuid} uuid={uuid}>
      {(event) => <EventSubscriptionsView event={event} />}
    </EventLoader>
  );
}
