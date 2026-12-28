import type { ComponentProps } from 'react';

import { formatChoirDay } from '@/lib/choir-time';

import { useEventChoices } from '../hooks/use-event-choices';
import type { DocumentEvent } from '../types';
import { SelectField } from './select-field';

type EventSelectProps = Omit<ComponentProps<'select'>, 'children'> & {
  // Événement déjà lié : proposé même s'il n'est plus parmi les récents.
  current?: DocumentEvent | null;
  error?: string;
};

function EventOption({ event }: { event: DocumentEvent }) {
  return (
    <option value={event.uuid}>
      {`${event.name} · ${formatChoirDay(event.date_start, true)}`}
    </option>
  );
}

// Événement d'un document (catégorie des événements, facultatif) : les 20
// prochains et les 20 derniers passés.
export function EventSelect({ current, error, ...props }: EventSelectProps) {
  const choices = useEventChoices(true);
  const upcoming = choices.data?.upcoming ?? [];
  const past = choices.data?.past ?? [];
  const isListed = [...upcoming, ...past].some(
    ({ uuid }) => uuid === current?.uuid,
  );

  return (
    <SelectField
      label="Événement"
      optional
      error={
        error ??
        (choices.isError
          ? 'Impossible de charger les événements. Rouvrez la fenêtre pour réessayer.'
          : undefined)
      }
      hint="Le document s'affiche aussi sur la fiche de cet événement."
      // La valeur du formulaire se pose quand son option existe : la liste est
      // remontée à l'arrivée des événements.
      key={choices.data ? 'loaded' : 'loading'}
      {...props}
    >
      <option value="">
        {choices.isPending ? 'Chargement des événements…' : 'Aucun événement'}
      </option>
      {current && !isListed ? <EventOption event={current} /> : null}
      {upcoming.length > 0 ? (
        <optgroup label="À venir">
          {upcoming.map((event) => (
            <EventOption key={event.uuid} event={event} />
          ))}
        </optgroup>
      ) : null}
      {past.length > 0 ? (
        <optgroup label="Passés">
          {past.map((event) => (
            <EventOption key={event.uuid} event={event} />
          ))}
        </optgroup>
      ) : null}
    </SelectField>
  );
}
