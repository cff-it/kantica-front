import { X } from 'lucide-react';
import { useEffect, useRef, type RefObject } from 'react';

import { Button } from '@/components/ui/button';

import {
  NO_FILTERS,
  countFilters,
  getActiveFilters,
  type SongFilterLists,
  type SongFilters,
} from '../song-filters';
import { CategoryDot } from './category-dot';

type ActiveSongFiltersProps = {
  filters: SongFilters;
  lists: SongFilterLists;
  onChange: (filters: SongFilters) => void;
  // Reçoit le focus quand le dernier filtre est retiré (le bouton « Filtrer ») :
  // la pastille qui l'avait disparaît avec lui.
  returnFocusRef: RefObject<HTMLButtonElement | null>;
};

// Filtres actifs du répertoire (KAN-102), en pastilles sous la recherche :
// chacune se retire d'un appui, « Tout effacer » les retire tous. Après un
// retrait, le focus passe à la pastille qui prend la place (ou à la
// précédente), sinon au bouton « Filtrer ».
export function ActiveSongFilters({
  filters,
  lists,
  onChange,
  returnFocusRef,
}: ActiveSongFiltersProps) {
  const items = getActiveFilters(filters, lists);
  // Filtres actifs : un retrait (une pastille, « Tout effacer ») les change
  // toujours, même sans pastille affichée (liste pas chargée) ; la demande de
  // focus se règle donc au rendu qui suit (revues de la PR).
  const filtersKey = JSON.stringify(filters);
  const listRef = useRef<HTMLUListElement>(null);
  // Rang de la pastille retirée (-1 : tout effacé), le temps que la liste soit
  // rendue sans elle.
  const focusRequest = useRef<number | null>(null);

  useEffect(() => {
    const request = focusRequest.current;

    if (request === null) {
      return;
    }

    focusRequest.current = null;
    const pills = listRef.current?.querySelectorAll<HTMLButtonElement>(
      'button[data-filter-pill]',
    );

    // Sans défilement : la cible est voisine de la pastille qu'on vient de
    // toucher, donc déjà à l'écran, mais souvent dans la marge haute de 96 px
    // de la page (`scroll-padding-top`), que le navigateur ferait sinon
    // remonter.
    if (request >= 0 && pills && pills.length > 0) {
      pills[Math.min(request, pills.length - 1)].focus({ preventScroll: true });
    } else {
      returnFocusRef.current?.focus({ preventScroll: true });
    }
  }, [filtersKey, returnFocusRef]);

  // Un filtre dont la liste n'est pas (encore) chargée n'a pas de nom, donc pas
  // de pastille : « Tout effacer » reste là tant qu'un filtre est actif, pour
  // qu'une adresse partagée puisse toujours être vidée (revue de la PR).
  if (countFilters(filters) === 0) {
    return null;
  }

  return (
    <ul
      ref={listRef}
      aria-label="Filtres actifs"
      className="flex flex-wrap items-center gap-2"
    >
      {items.map((item, index) => (
        <li key={item.key}>
          <button
            type="button"
            data-filter-pill
            aria-label={`Retirer le filtre « ${item.label} »`}
            onClick={() => {
              focusRequest.current = index;
              onChange(item.without);
            }}
            className="inline-flex h-11 max-w-full items-center gap-2 rounded-full border bg-secondary px-4 text-base font-semibold outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {item.color ? <CategoryDot color={item.color} /> : null}
            <span className="min-w-0 truncate">{item.label}</span>
            <X aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </button>
        </li>
      ))}
      <li>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            focusRequest.current = -1;
            onChange(NO_FILTERS);
          }}
          className="h-11 px-3 text-base font-semibold text-link hover:text-link"
        >
          Tout effacer
        </Button>
      </li>
    </ul>
  );
}
