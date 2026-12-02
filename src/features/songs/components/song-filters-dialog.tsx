import { useId, useState, type ReactNode, type RefObject } from 'react';

import { ActionButton } from '@/components/common/action-button';
import { SearchField } from '@/components/common/search-field';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';

import { FAMILY_TITLES, groupByFamily } from '../categories';
import {
  MAX_FILTER_CATEGORIES,
  NO_FILTERS,
  countFilters,
  getShowResultsLabel,
  matchesFilterSearch,
  type SongFilterLists,
  type SongFilters,
} from '../song-filters';
import { CategoryDot } from './category-dot';

type SongFiltersDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: SongFilters;
  lists: SongFilterLists;
  // Chaque choix s'applique aussitôt : la liste derrière la fenêtre suit.
  onChange: (filters: SongFilters) => void;
  // Chants trouvés avec ces filtres et la recherche (bouton qui ferme).
  total?: number;
  // Bouton « Filtrer », qui reprend le focus à la fermeture : sans
  // `DialogTrigger`, Radix le laisserait sur la page.
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  // Catégories, livrets ou messes chantées en cours de chargement, ou en échec
  // (« Réessayer » les recharge) : sans cela, leurs groupes manqueraient sans
  // explication (revue de la PR).
  listsLoading?: boolean;
  listsError?: boolean;
  onRetryLists?: () => void;
};

const OPTION =
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-base hover:bg-muted';
const INPUT = 'size-5 shrink-0 cursor-pointer accent-primary';

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 px-3 text-base font-semibold">{title}</legend>
      <ul className="grid gap-x-2 sm:grid-cols-2">{children}</ul>
    </fieldset>
  );
}

// Fenêtre « Filtrer » du répertoire et du choix d'un chant (KAN-102) : feuille
// en bas sur mobile, fenêtre centrée dès `md`. Catégories par famille (cases :
// « ou » dans une famille, « et » entre familles, appliqué par le back), un
// livret et une messe chantée (boutons radio, « Tous » d'abord), « Avec
// partition » et « Avec vidéo ». « Chercher un filtre » réduit les choix, sans
// tenir compte de la casse ni des accents. Chaque choix s'applique aussitôt ;
// « Afficher N chants » ferme la fenêtre, « Tout effacer » retire tout.
export function SongFiltersDialog({
  open,
  onOpenChange,
  filters,
  lists,
  onChange,
  total,
  returnFocusRef,
  listsLoading = false,
  listsError = false,
  onRetryLists,
}: SongFiltersDialogProps) {
  const [search, setSearch] = useState('');
  const [wasOpen, setWasOpen] = useState(open);
  const baseId = useId();
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);

  // Chaque ouverture repart sans recherche de filtre (motif React « ajuster un
  // état quand une valeur change »).
  if (open !== wasOpen) {
    setWasOpen(open);

    if (open) {
      setSearch('');
    }
  }

  const shown = (label: string) => matchesFilterSearch(label, search);
  const families = groupByFamily(lists.categories ?? [])
    .map((group) => ({
      ...group,
      categories: group.categories.filter(({ name }) => shown(name)),
    }))
    .filter((group) => group.categories.length > 0);
  const libretti = (lists.libretti ?? []).filter(({ name }) => shown(name));
  const massSettings = (lists.massSettings ?? []).filter(({ name, composer }) =>
    shown(`${name} ${composer ?? ''}`),
  );
  const media = [
    { key: 'withScore', label: 'Avec partition' },
    { key: 'withVideo', label: 'Avec vidéo' },
  ] as const;
  const shownMedia = media.filter(({ label }) => shown(label));
  const nothing =
    families.length === 0 &&
    libretti.length === 0 &&
    massSettings.length === 0 &&
    shownMedia.length === 0;

  // 20 catégories au plus, comme le back : au-delà, une case non cochée ne
  // répond plus (`aria-disabled`, elle garde le focus) et une note le dit.
  const categoriesFull = filters.categories.length >= MAX_FILTER_CATEGORIES;
  const toggleCategory = (id: number, checked: boolean) => {
    if (checked && categoriesFull) {
      return;
    }

    onChange({
      ...filters,
      categories: checked
        ? [...filters.categories, id]
        : filters.categories.filter((item) => item !== id),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetDialogContent
        className="flex max-h-[90dvh] flex-col gap-4 md:max-h-[min(44rem,90dvh)] md:max-w-xl"
        // Sur un téléphone, le focus va à la fenêtre et non à « Chercher un
        // filtre » : le clavier couvrirait la moitié de la feuille (comme
        // « Nouvelle messe »). Dès `lg`, il va à la recherche.
        onOpenAutoFocus={(event) => {
          if (!isWeb) {
            event.preventDefault();
            (event.currentTarget as HTMLElement | null)?.focus();
          }
        }}
        // Sans défilement : le bouton est en haut de la page, souvent dans sa
        // marge haute de 96 px (`scroll-padding-top`) ; le navigateur la ferait
        // sinon remonter à chaque fermeture, et la liste filtrée avec elle. La
        // page est bloquée pendant la fenêtre : le bouton est resté là où il a
        // été appuyé.
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusRef.current?.focus({ preventScroll: true });
        }}
      >
        <DialogHeader className="gap-1 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Filtrer le répertoire
          </DialogTitle>
          <DialogDescription className="text-base">
            Chaque choix s'applique aussitôt. Deux catégories d'une même famille
            s'additionnent, deux familles se combinent.
          </DialogDescription>
        </DialogHeader>

        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Chercher un filtre"
          label="Chercher un filtre"
        />

        <div className="-mx-2 min-h-0 flex-1 space-y-5 overflow-y-auto px-2 pb-1">
          {listsLoading ? (
            <p role="status" className="px-3 text-muted-foreground">
              Chargement des filtres…
            </p>
          ) : null}
          {listsError ? (
            <div role="alert" className="flex flex-wrap items-center gap-3 px-3">
              <p className="text-destructive">
                Certains filtres n'ont pas pu être chargés.
              </p>
              {onRetryLists ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onRetryLists}
                  className="h-11 rounded-xl px-4 text-base font-semibold"
                >
                  Réessayer
                </Button>
              ) : null}
            </div>
          ) : null}
          {categoriesFull ? (
            <p className="px-3 text-muted-foreground">
              {`${MAX_FILTER_CATEGORIES} catégories au plus : décochez-en une pour en choisir une autre.`}
            </p>
          ) : null}
          {families.map((group) => (
            <FilterGroup key={group.family} title={FAMILY_TITLES[group.family]}>
              {group.categories.map((category) => (
                <li key={category.id}>
                  <label className={OPTION}>
                    <input
                      type="checkbox"
                      checked={filters.categories.includes(category.id)}
                      aria-disabled={
                        categoriesFull &&
                        !filters.categories.includes(category.id)
                      }
                      onChange={(event) =>
                        toggleCategory(category.id, event.target.checked)
                      }
                      className={`${INPUT} aria-disabled:opacity-50`}
                    />
                    <CategoryDot color={category.color} />
                    <span className="min-w-0 wrap-anywhere">{category.name}</span>
                  </label>
                </li>
              ))}
            </FilterGroup>
          ))}

          {libretti.length > 0 ? (
            <FilterGroup title="Livret">
              <li>
                <label className={OPTION}>
                  <input
                    type="radio"
                    name={`${baseId}-libretto`}
                    checked={filters.libretto === undefined}
                    onChange={() => onChange({ ...filters, libretto: undefined })}
                    className={INPUT}
                  />
                  Tous les livrets
                </label>
              </li>
              {libretti.map((libretto) => (
                <li key={libretto.id}>
                  <label className={OPTION}>
                    <input
                      type="radio"
                      name={`${baseId}-libretto`}
                      checked={filters.libretto === libretto.id}
                      onChange={() => onChange({ ...filters, libretto: libretto.id })}
                      className={INPUT}
                    />
                    <CategoryDot color={libretto.color} />
                    <span className="min-w-0 wrap-anywhere">{libretto.name}</span>
                  </label>
                </li>
              ))}
            </FilterGroup>
          ) : null}

          {massSettings.length > 0 ? (
            <FilterGroup title="Messe chantée">
              <li>
                <label className={OPTION}>
                  <input
                    type="radio"
                    name={`${baseId}-mass-setting`}
                    checked={filters.massSetting === undefined}
                    onChange={() => onChange({ ...filters, massSetting: undefined })}
                    className={INPUT}
                  />
                  Toutes les messes chantées
                </label>
              </li>
              {massSettings.map((massSetting) => (
                <li key={massSetting.id}>
                  <label className={OPTION}>
                    <input
                      type="radio"
                      name={`${baseId}-mass-setting`}
                      checked={filters.massSetting === massSetting.id}
                      onChange={() =>
                        onChange({ ...filters, massSetting: massSetting.id })
                      }
                      className={INPUT}
                    />
                    <span className="min-w-0 wrap-anywhere">
                      {massSetting.name}
                      {massSetting.composer ? (
                        <span className="text-muted-foreground">
                          {` (${massSetting.composer})`}
                        </span>
                      ) : null}
                    </span>
                  </label>
                </li>
              ))}
            </FilterGroup>
          ) : null}

          {shownMedia.length > 0 ? (
            <FilterGroup title="Partitions et vidéos">
              {shownMedia.map(({ key, label }) => (
                <li key={key}>
                  <label className={OPTION}>
                    <input
                      type="checkbox"
                      checked={filters[key]}
                      onChange={(event) =>
                        onChange({ ...filters, [key]: event.target.checked })
                      }
                      className={INPUT}
                    />
                    {label}
                  </label>
                </li>
              ))}
            </FilterGroup>
          ) : null}

          {nothing && !listsLoading ? (
            <p role="status" className="px-3 py-4 text-muted-foreground">
              {`Aucun filtre ne correspond à « ${search.trim()} ».`}
            </p>
          ) : null}
        </div>

        <DialogFooter className="gap-3 sm:items-center">
          <ActionButton
            type="button"
            variant="ghost"
            aria-disabled={countFilters(filters) === 0}
            onClick={() => {
              if (countFilters(filters) > 0) {
                onChange(NO_FILTERS);
              }
            }}
            className="text-link hover:text-link aria-disabled:opacity-50 sm:w-auto"
          >
            Tout effacer
          </ActionButton>
          <ActionButton
            type="button"
            onClick={() => onOpenChange(false)}
            className="sm:w-auto"
          >
            {getShowResultsLabel(total)}
          </ActionButton>
        </DialogFooter>
      </SheetDialogContent>
    </Dialog>
  );
}
