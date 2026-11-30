import { RoleGuard } from '@/components/common/role-guard';
import { SearchField } from '@/components/common/search-field';
import { usePageInRange } from '@/hooks/use-page-in-range';

import { AddSongLink } from '../components/add-song-link';
import { SongsResults } from '../components/songs-results';
import { ThemeFilter } from '../components/theme-filter';
import { ThemesLink } from '../components/themes-link';
import { useLiturgicalThemes } from '../hooks/use-liturgical-themes';
import { useSongs } from '../hooks/use-songs';
import { useSongsFilters } from '../hooks/use-songs-filters';
import { getSongsCountLabel } from '../utils';

// Répertoire (KAN-18, US-04), maquettes 03-Repertoire-et-voix/01-Repertoire :
// premier onglet et page d'accueil après la connexion, pour tous les rôles.
// Pastilles de filtre par thème liturgique et bouton « Thèmes » de l'admin
// (KAN-23). Sans thème chargé (aucun, ou erreur), les pastilles ne s'affichent
// pas : le répertoire reste consultable.
export function SongsListPage() {
  const filters = useSongsFilters();
  const songs = useSongs(filters.query);
  const themes = useLiturgicalThemes();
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
            <ThemesLink />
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
        {themes.data && themes.data.length > 0 ? (
          <ThemeFilter
            themes={themes.data}
            value={filters.theme}
            onChange={filters.setTheme}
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
