import { Check } from 'lucide-react';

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

import { useSongCategories } from '../hooks/use-song-categories';
import { useSongs } from '../hooks/use-songs';
import { useSongsFilters } from '../hooks/use-songs-filters';
import type { SongListItem } from '../types';
import { getMatchedAliasLabel, getSongAuthorAndCategories } from '../utils';
import { CategoryFilter } from './category-filter';

type SongPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Ce que l'on choisit, sous le titre (« Pour l'Entrée »).
  description: string;
  // Cantique déjà choisi, marqué dans la liste.
  currentSongId?: number | null;
  // Choix en cours d'enregistrement : la liste ne répond plus.
  pending?: boolean;
  onSelect: (song: SongListItem) => void;
};

type SongPickerResultsProps = Pick<
  SongPickerDialogProps,
  'currentSongId' | 'pending' | 'onSelect'
>;

// Recherche « Titre ou auteur », pastilles des catégories et liste du répertoire
// (mêmes données que l'onglet Répertoire, `GET /api/songs`). Monté à
// l'ouverture : chaque ouverture repart de la liste complète.
function SongPickerResults({
  currentSongId,
  pending = false,
  onSelect,
}: SongPickerResultsProps) {
  const categories = useSongCategories();
  const filters = useSongsFilters(categories.data);
  const songs = useSongs(filters.query);
  usePageInRange(songs.data?.meta, filters.query.page ?? 1, filters.setPage);

  const list = songs.data?.data ?? [];
  const loading =
    songs.isPending ||
    (songs.data !== undefined &&
      list.length === 0 &&
      isPageOutOfRange(songs.data.meta));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <SearchField
        value={filters.search}
        onChange={filters.setSearch}
        placeholder="Titre ou auteur"
        label="Rechercher un titre ou un auteur"
      />
      {categories.data && categories.data.length > 0 ? (
        <CategoryFilter
          categories={categories.data}
          value={filters.category}
          onChange={filters.setCategory}
        />
      ) : null}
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
                        <span className="block font-heading text-xl leading-tight font-semibold wrap-anywhere">
                          {song.title}
                        </span>
                        {song.matched_alias ? (
                          <span className="block wrap-anywhere text-muted-foreground italic">
                            {getMatchedAliasLabel(song.matched_alias)}
                          </span>
                        ) : null}
                        {details ? (
                          <span className="block text-muted-foreground wrap-anywhere">
                            {details}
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
// quand l'appelant a enregistré le choix.
export function SongPickerDialog({
  open,
  onOpenChange,
  description,
  currentSongId,
  pending,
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
            onSelect={onSelect}
          />
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}
