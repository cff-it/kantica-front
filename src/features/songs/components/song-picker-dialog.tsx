import { Check } from 'lucide-react';
import { useRef, useState } from 'react';

import { ListPagination } from '@/components/common/list-pagination';
import { SearchField } from '@/components/common/search-field';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isPageOutOfRange, usePageInRange } from '@/hooks/use-page-in-range';
import { cn } from '@/lib/utils';

import { useLibretti } from '../hooks/use-libretti';
import { useMassSettings } from '../hooks/use-mass-settings';
import { useSongCategories } from '../hooks/use-song-categories';
import { useSongs } from '../hooks/use-songs';
import { useSongsFilters } from '../hooks/use-songs-filters';
import type { SongListItem, SongSuggestionContext } from '../types';
import {
  formatLastSung,
  getSongAuthorAndCategories,
  PICKER_DETAILS,
} from '../utils';
import { ActiveSongFilters } from './active-song-filters';
import { SongFiltersButton } from './song-filters-button';
import { SongFiltersDialog } from './song-filters-dialog';
import { SongMatchDetails } from './song-match-details';

type SongPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Ce que l'on choisit, sous le titre (« Pour l'Entrée »).
  description: string;
  // Cantique déjà choisi, marqué dans la liste.
  currentSongId?: number | null;
  // Choix en cours d'enregistrement : la liste ne répond plus.
  pending?: boolean;
  // Suggestions (KAN-108) : la catégorie de l'élément et le temps de la messe ;
  // les chants qui les ont viennent d'abord, avec le repère « Suggéré ».
  suggestFor?: SongSuggestionContext;
  onSelect: (song: SongListItem) => void;
};

type SongPickerResultsProps = Pick<
  SongPickerDialogProps,
  'currentSongId' | 'pending' | 'onSelect' | 'suggestFor'
>;

// Recherche dans tout le chant (KAN-101), bouton « Filtrer » et filtres actifs
// (KAN-102 : la même fenêtre que le répertoire, ses choix gardés dans un état
// local) et liste du répertoire (mêmes données que l'onglet Répertoire,
// `GET /api/songs`). Monté à l'ouverture : chaque ouverture repart de la liste
// complète.
function SongPickerResults({
  currentSongId,
  pending = false,
  onSelect,
  suggestFor,
}: SongPickerResultsProps) {
  const categories = useSongCategories();
  const libretti = useLibretti();
  const massSettings = useMassSettings();
  const lists = {
    categories: categories.data,
    libretti: libretti.data,
    massSettings: massSettings.data,
  };
  const filters = useSongsFilters(lists);
  // Suggestions (KAN-108) : le back classe la liste ; avec une recherche, son
  // ordre passe d'abord. Rien n'est retiré du répertoire. La catégorie de
  // l'élément n'est envoyée que si elle est encore dans l'ordinaire : reclassée
  // en thème depuis la création de la messe, le back la refuserait (422) et la
  // liste ne s'afficherait plus. Tant que les catégories se lisent, la liste
  // part sans elle, puis se reclasse.
  const suggestCategory =
    suggestFor?.categoryId != null &&
    categories.data?.some(
      (category) =>
        category.id === suggestFor.categoryId && category.family === 'ordinary',
    )
      ? suggestFor.categoryId
      : undefined;
  const songs = useSongs({
    ...filters.query,
    suggest_category: suggestCategory,
    suggest_season: suggestFor?.season,
  });
  usePageInRange(songs.data?.meta, filters.query.page ?? 1, filters.setPage);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersButtonRef = useRef<HTMLButtonElement>(null);

  const list = songs.data?.data ?? [];
  const loading =
    songs.isPending ||
    (songs.data !== undefined &&
      list.length === 0 &&
      isPageOutOfRange(songs.data.meta));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center gap-3">
        <SearchField
          value={filters.search}
          onChange={filters.setSearch}
          // Sous le titre « Choisir un chant », « Rechercher » suffit : à
          // 390 px, la feuille et « Filtrer » ne laissent pas la place de la
          // phrase entière, que garde le nom accessible.
          placeholder="Rechercher"
          label="Rechercher un chant : titre, nom usuel, auteur, cote, page, livret, catégorie, messe chantée ou paroles"
          className="min-w-0 flex-1"
          inDialog
        />
        <SongFiltersButton
          ref={filtersButtonRef}
          count={filters.activeCount}
          onClick={() => setFiltersOpen(true)}
        />
      </div>
      <ActiveSongFilters
        filters={filters.filters}
        lists={lists}
        onChange={filters.setFilters}
        returnFocusRef={filtersButtonRef}
      />
      <SongFiltersDialog
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        filters={filters.filters}
        lists={lists}
        onChange={filters.setFilters}
        total={songs.data?.meta.total}
        returnFocusRef={filtersButtonRef}
        listsLoading={
          categories.isPending || libretti.isPending || massSettings.isPending
        }
        listsError={
          categories.isError || libretti.isError || massSettings.isError
        }
        onRetryLists={() => {
          for (const list of [categories, libretti, massSettings]) {
            if (list.isError) {
              void list.refetch();
            }
          }
        }}
      />
      <div className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2">
        {loading ? (
          <p role="status" className="py-8 text-center text-muted-foreground">
            Chargement du répertoire…
          </p>
        ) : songs.isError ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 py-8 text-center"
          >
            <p className="text-destructive">
              Impossible de charger le répertoire.
            </p>
            <Button
              variant="outline"
              className="h-11 rounded-xl px-5 text-base font-semibold"
              onClick={() => void songs.refetch()}
            >
              Réessayer
            </Button>
          </div>
        ) : list.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">
            {filters.filtered
              ? 'Aucun chant ne correspond à votre recherche.'
              : 'Aucun chant au répertoire pour le moment.'}
          </p>
        ) : (
          <>
            <ul
              aria-busy={songs.isPlaceholderData || undefined}
              className={cn(
                'divide-y transition-opacity',
                songs.isPlaceholderData && 'opacity-60',
              )}
            >
              {list.map((song) => {
                const current = song.id === currentSongId;
                const details = getSongAuthorAndCategories(song);

                return (
                  <li key={song.id}>
                    <button
                      type="button"
                      disabled={pending}
                      aria-current={current || undefined}
                      onClick={() => onSelect(song)}
                      className="flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span className="min-w-0 flex-1 space-y-0.5">
                        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="font-heading text-xl leading-tight font-semibold wrap-anywhere">
                            {song.title}
                          </span>
                          {song.suggested ? (
                            <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 font-sans text-sm font-semibold text-link">
                              Suggéré
                            </span>
                          ) : null}
                        </span>
                        <SongMatchDetails song={song} shown={PICKER_DETAILS} />
                        {details ? (
                          <span className="block text-muted-foreground wrap-anywhere">
                            {details}
                          </span>
                        ) : null}
                        {song.last_sung_at ? (
                          <span className="block text-sm text-muted-foreground">
                            Chanté le {formatLastSung(song.last_sung_at)}
                          </span>
                        ) : null}
                      </span>
                      {current ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-base font-semibold text-link">
                          <Check aria-hidden className="size-4" />
                          Choisi
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            {songs.data ? (
              <ListPagination
                page={songs.data.meta.current_page}
                lastPage={songs.data.meta.last_page}
                onPageChange={filters.setPage}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

// Choix d'un cantique du répertoire (KAN-7 : partie vide d'une messe, ou
// « Changer »). Aucune maquette : feuille en bas sur mobile, fenêtre centrée
// dès `md`, avec la recherche et les pastilles de thème du répertoire
// (décision du cadrage). Un appui choisit le cantique ; la fenêtre se ferme
// quand l'appelant a enregistré le choix. Avec `suggestFor` (KAN-108), les
// chants suggérés viennent d'abord, marqués « Suggéré » ; chaque ligne dit
// aussi quand le chant a été chanté pour la dernière fois, sans changer
// l'ordre.
export function SongPickerDialog({
  open,
  onOpenChange,
  description,
  currentSongId,
  pending,
  suggestFor,
  onSelect,
}: SongPickerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetDialogContent className="flex h-[85dvh] flex-col gap-4 md:h-[min(42rem,90dvh)] md:max-w-2xl">
        <DialogHeader className="gap-1 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Choisir un chant
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <SongPickerResults
            currentSongId={currentSongId}
            pending={pending}
            suggestFor={suggestFor}
            onSelect={onSelect}
          />
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}
