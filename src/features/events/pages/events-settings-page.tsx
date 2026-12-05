import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { paths } from '@/lib/paths';

import { EventTypesForm } from '../components/event-types-form';
import { EventTypesLoader } from '../components/event-types-loader';
import { PlacesManager } from '../components/places-manager';

// « Réglages des événements » (`/events/settings`, KAN-117, droit « gérer les
// événements »), ouvert par « Réglages » de la liste : les types d'événements
// (ordre, couleur, masquage), puis les lieux. Aucune maquette : sur le modèle
// des « Réglages des messes ».
export function EventsSettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Link
        to={paths.events}
        className="-mt-3 -ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:-mt-3.5"
      >
        <ChevronLeft aria-hidden className="size-6 lg:size-5" />
        Événements
      </Link>
      <h1 className="mt-1 mb-5 text-4xl lg:mb-6">Réglages des événements</h1>
      <div className="flex flex-col gap-10">
        <EventTypesLoader>
          {(types) => <EventTypesForm types={types} />}
        </EventTypesLoader>
        <PlacesManager />
      </div>
    </div>
  );
}
