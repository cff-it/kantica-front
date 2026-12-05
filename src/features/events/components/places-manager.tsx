import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { isForbiddenError } from '@/lib/api-errors';

import { usePlaces } from '../hooks/use-places';
import type { Place } from '../types';
import { formatEventsCount, getPlaceMapUrl } from '../utils';
import { DeletePlaceDialog } from './delete-place-dialog';
import { PlaceFormDialog } from './place-form-dialog';

const ICON_BUTTON_CLASS =
  'h-11 gap-2 rounded-xl px-3 text-base font-semibold max-sm:w-11 max-sm:px-0';

type PlaceItemProps = {
  place: Place;
  onEdit: (place: Place, opener: HTMLElement) => void;
  onDelete: (place: Place, opener: HTMLElement) => void;
};

// Un lieu : nom, adresse, nombre d'événements et « Voir sur la carte » ;
// « Modifier », et « Supprimer » tant qu'aucun événement ne s'y tient.
function PlaceItem({ place, onEdit, onDelete }: PlaceItemProps) {
  const count = place.events_count ?? 0;
  const mapUrl = getPlaceMapUrl(place);

  return (
    <li className="flex items-start gap-3 px-4 py-4 lg:px-6">
      <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-lg font-semibold wrap-anywhere">{place.name}</p>
        {place.address ? (
          <p className="text-base whitespace-pre-line text-muted-foreground wrap-anywhere">
            {place.address}
          </p>
        ) : null}
        <p className="text-base text-muted-foreground">
          {count === 0 ? 'Aucun événement' : formatEventsCount(count)}
          {mapUrl ? (
            <>
              {' · '}
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Voir sur la carte
                <span className="sr-only">{` : ${place.name} (nouvel onglet)`}</span>
              </a>
            </>
          ) : null}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={(event) => onEdit(place, event.currentTarget)}
          className={ICON_BUTTON_CLASS}
        >
          <Pencil aria-hidden className="size-5" />
          <span className="max-sm:sr-only">Modifier</span>
          <span className="sr-only">{` ${place.name}`}</span>
        </Button>
        {count === 0 ? (
          <Button
            type="button"
            variant="outline"
            onClick={(event) => onDelete(place, event.currentTarget)}
            className={`${ICON_BUTTON_CLASS} text-destructive hover:text-destructive`}
          >
            <Trash2 aria-hidden className="size-5" />
            <span className="max-sm:sr-only">Supprimer</span>
            <span className="sr-only">{` ${place.name}`}</span>
          </Button>
        ) : null}
      </div>
    </li>
  );
}

// Lieux des « Réglages des événements » (KAN-117) : la liste par nom, avec le
// nombre d'événements de chacun, puis « Ajouter un lieu ». Un lieu se modifie
// toujours (ses événements suivent) ; il ne se supprime que s'il ne sert à
// aucun événement. Un lieu se crée aussi depuis le formulaire d'un événement.
export function PlacesManager() {
  const places = usePlaces();
  const titleId = useId();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const formFocus = useReturnFocus();
  const deleteFocus = useReturnFocus(addButtonRef);
  const [formOpen, setFormOpen] = useState(false);
  const [editedPlace, setEditedPlace] = useState<Place | undefined>();
  const [deletedPlace, setDeletedPlace] = useState<Place | null>(null);

  const openForm = (place: Place | undefined, opener: HTMLElement) => {
    formFocus.remember(opener);
    setEditedPlace(place);
    setFormOpen(true);
  };

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={titleId} className="text-3xl">
          Lieux
        </h2>
        {places.data ? (
          <p className="text-base text-muted-foreground">
            {`${places.data.length} ${places.data.length > 1 ? 'lieux' : 'lieu'}`}
          </p>
        ) : null}
      </div>
      <p className="text-base text-muted-foreground">
        Les coordonnées GPS, collées depuis une carte, placent « Voir sur la
        carte » au bon endroit ; sans elles, la carte cherche l'adresse.
      </p>
      {places.data ? (
        places.data.length > 0 ? (
          <ul className="divide-y rounded-2xl border bg-card text-card-foreground">
            {places.data.map((place) => (
              <PlaceItem
                key={place.id}
                place={place}
                onEdit={openForm}
                onDelete={(item, opener) => {
                  deleteFocus.remember(opener);
                  setDeletedPlace(item);
                }}
              />
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-base text-muted-foreground">
            Aucun lieu pour l'instant.
          </p>
        )
      ) : places.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-6 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(places.error)
              ? "Vous n'avez pas accès aux lieux."
              : 'Impossible de charger les lieux.'}
          </p>
          {isForbiddenError(places.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void places.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : (
        <p role="status" className="py-6 text-center text-muted-foreground">
          Chargement des lieux…
        </p>
      )}
      <Button
        ref={addButtonRef}
        type="button"
        variant="outline"
        onClick={(event) => openForm(undefined, event.currentTarget)}
        className="h-auto min-h-12 gap-2 rounded-2xl border-dashed border-primary/40 bg-transparent py-2 text-base font-semibold whitespace-normal text-link hover:bg-secondary dark:bg-transparent dark:hover:bg-secondary"
      >
        <Plus aria-hidden className="size-5" />
        Ajouter un lieu
      </Button>
      <PlaceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        place={editedPlace}
        onCloseAutoFocus={formFocus.onCloseAutoFocus}
      />
      <DeletePlaceDialog
        place={deletedPlace}
        onClose={() => setDeletedPlace(null)}
        onCloseAutoFocus={deleteFocus.onCloseAutoFocus}
      />
    </section>
  );
}
