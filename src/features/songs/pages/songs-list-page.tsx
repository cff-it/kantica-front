import { useRef, useState } from 'react';

import { RightGuard } from '@/components/common/right-guard';
import { SearchField } from '@/components/common/search-field';
import { useSongListColumns } from '@/features/profile';
import { usePageInRange } from '@/hooks/use-page-in-range';

import { AddSongLink } from '../components/add-song-link';
import { ActiveSongFilters } from '../components/active-song-filters';
import { CategoriesLink } from '../components/categories-link';
import { LibrettiLink } from '../components/libretti-link';
import { MassSettingsLink } from '../components/mass-settings-link';
import { SongFiltersButton } from '../components/song-filters-button';
import { SongFiltersDialog } from '../components/song-filters-dialog';
import { SongsResults } from '../components/songs-results';
import { useLibretti } from '../hooks/use-libretti';
import { useMassSettings } from '../hooks/use-mass-settings';
import { useSongCategories } from '../hooks/use-song-categories';
import { useSongs } from '../hooks/use-songs';
import { useSongsFilters } from '../hooks/use-songs-filters';
import { getSongsCountLabel } from '../utils';

// Répertoire (KAN-18, US-04), maquettes 03-Repertoire-et-voix/01-Repertoire :
// premier onglet et page d'accueil après la connexion, pour tous les rôles.
// Recherche dans tout le chant (KAN-101) et bouton « Filtrer » (KAN-102) : une
// fenêtre de filtres (catégories par famille, livret avec la liste triée par
// page, messe chantée, avec partition, avec vidéo), les filtres actifs en
// pastilles sous la recherche ; recherche et filtres dans l'adresse. Boutons
// « Catégories » (KAN-95), « Livrets » (KAN-96) et « Messes chantées » (KAN-99)
// pour qui gère le répertoire (KAN-114). Sans catégorie, livret ou messe chantée chargés (aucun, ou
// erreur), leurs choix manquent à la fenêtre : le répertoire reste consultable.
// Chaque ligne montre les informations choisies dans « Préférences » (KAN-103).
export function SongsListPage() {
  const columns = useSongListColumns();
  const categories = useSongCategories();
  const libretti = useLibretti();
  const massSettings = useMassSettings();
  const lists = {
    categories: categories.data,
    libretti: libretti.data,
    massSettings: massSettings.data,
  };
  const filters = useSongsFilters(lists, { inUrl: true });
  const songs = useSongs(filters.query);
  usePageInRange(songs.data?.meta, filters.query.page ?? 1, filters.setPage);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersButtonRef = useRef<HTMLButtonElement>(null);

  const count = songs.data?.meta.songs_count;

  return (
    <>
      {/* Boutons de qui gère le répertoire (Catégories, Livrets, Messes
          chantées, Ajouter) : sur un
          téléphone, ils passent sous le titre plutôt que de le recouvrir. */}
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pb-6">
        <div className="min-w-0 space-y-1">
          <h1 className="text-4xl">Répertoire</h1>
          {count === undefined ? null : (
            <p className="text-muted-foreground">{getSongsCountLabel(count)}</p>
          )}
        </div>
        <RightGuard rights={['manage_songs']}>
          <div className="flex shrink-0 gap-2">
            <CategoriesLink />
            <LibrettiLink />
            <MassSettingsLink />
            <AddSongLink />
          </div>
        </RightGuard>
      </header>

      {/* Recherche et « Filtrer » sur une ligne, les filtres actifs dessous
          (KAN-102) : ils remplacent les pastilles des catégories et les listes
          du livret et de la messe chantée. */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <SearchField
            value={filters.search}
            onChange={filters.setSearch}
            placeholder="Rechercher un chant"
            label="Rechercher un chant : titre, nom usuel, auteur, cote, page, livret, catégorie, messe chantée ou paroles"
            className="min-w-0 flex-1 lg:max-w-md"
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
      </div>

      <SongsResults
        query={songs}
        filtered={filters.filtered}
        librettoId={filters.filters.libretto}
        columns={columns}
        onPageChange={filters.setPage}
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
    </>
  );
}
