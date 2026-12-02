import { RoleGuard } from '@/components/common/role-guard';
import { SearchField } from '@/components/common/search-field';
import { usePageInRange } from '@/hooks/use-page-in-range';

import { AddSongLink } from '../components/add-song-link';
import { CategoriesLink } from '../components/categories-link';
import { CategoryFilter } from '../components/category-filter';
import { SongsResults } from '../components/songs-results';
import { useSongCategories } from '../hooks/use-song-categories';
import { useSongs } from '../hooks/use-songs';
import { useSongsFilters } from '../hooks/use-songs-filters';
import { getSongsCountLabel } from '../utils';

// Répertoire (KAN-18, US-04), maquettes 03-Repertoire-et-voix/01-Repertoire :
// premier onglet et page d'accueil après la connexion, pour tous les rôles.
// Pastilles de filtre par catégorie et bouton « Catégories » de l'admin
// (KAN-95, anciens thèmes de KAN-23). Sans catégorie chargée (aucune, ou
// erreur), les pastilles ne s'affichent pas : le répertoire reste consultable.
export function SongsListPage() {
  const categories = useSongCategories();
  const filters = useSongsFilters(categories.data);
  const songs = useSongs(filters.query);
  usePageInRange(songs.data?.meta, filters.query.page ?? 1, filters.setPage);

  const count = songs.data?.meta.songs_count;

  return (
    <>
      <header className="flex items-end justify-between gap-4 pb-6">
        <div className="min-w-0 space-y-1">
          <h1 className="text-4xl">Répertoire</h1>
          {count === undefined ? null : (
            <p className="text-muted-foreground">{getSongsCountLabel(count)}</p>
          )}
        </div>
        <RoleGuard roles={['admin']}>
          <div className="flex shrink-0 gap-2">
            <CategoriesLink />
            <AddSongLink />
          </div>
        </RoleGuard>
      </header>

      {/* Web : recherche à gauche, pastilles à droite sur la même ligne
          (maquette web) ; mobile : pastilles sous la recherche. */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <SearchField
          value={filters.search}
          onChange={filters.setSearch}
          placeholder="Titre ou auteur"
          label="Rechercher un titre ou un auteur"
          className="lg:w-80 lg:shrink-0"
        />
        {categories.data && categories.data.length > 0 ? (
          <CategoryFilter
            categories={categories.data}
            value={filters.category}
            onChange={filters.setCategory}
            className="lg:justify-end"
          />
        ) : null}
      </div>

      <SongsResults
        query={songs}
        filtered={filters.filtered}
        onPageChange={filters.setPage}
      />
    </>
  );
}
