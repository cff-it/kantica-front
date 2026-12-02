import { RoleGuard } from '@/components/common/role-guard';
import { SearchField } from '@/components/common/search-field';
import { usePageInRange } from '@/hooks/use-page-in-range';

import { AddSongLink } from '../components/add-song-link';
import { CategoriesLink } from '../components/categories-link';
import { CategoryFilter } from '../components/category-filter';
import { LibrettiLink } from '../components/libretti-link';
import { FilterSelect } from '../components/filter-select';
import { MassSettingsLink } from '../components/mass-settings-link';
import { SongsResults } from '../components/songs-results';
import { useLibretti } from '../hooks/use-libretti';
import { useMassSettings } from '../hooks/use-mass-settings';
import { useSongCategories } from '../hooks/use-song-categories';
import { useSongs } from '../hooks/use-songs';
import { useSongsFilters } from '../hooks/use-songs-filters';
import { getSongsCountLabel } from '../utils';

// Répertoire (KAN-18, US-04), maquettes 03-Repertoire-et-voix/01-Repertoire :
// premier onglet et page d'accueil après la connexion, pour tous les rôles.
// Pastilles de filtre par catégorie et bouton « Catégories » de l'admin
// (KAN-95, anciens thèmes de KAN-23) ; choix d'un livret, liste triée par page,
// et bouton « Livrets » de l'admin (KAN-96) ; choix d'une messe chantée et
// bouton « Messes chantées » de l'admin (KAN-99). Sans catégorie, livret ou
// messe chantée chargés (aucun, ou erreur), leurs choix ne s'affichent pas : le
// répertoire reste consultable.
export function SongsListPage() {
  const categories = useSongCategories();
  const libretti = useLibretti();
  const massSettings = useMassSettings();
  const filters = useSongsFilters(
    categories.data,
    libretti.data,
    massSettings.data,
  );
  const songs = useSongs(filters.query);
  usePageInRange(songs.data?.meta, filters.query.page ?? 1, filters.setPage);

  const count = songs.data?.meta.songs_count;

  return (
    <>
      {/* Trois boutons pour l'admin (Catégories, Livrets, Ajouter) : sur un
          téléphone, ils passent sous le titre plutôt que de le recouvrir. */}
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pb-6">
        <div className="min-w-0 space-y-1">
          <h1 className="text-4xl">Répertoire</h1>
          {count === undefined ? null : (
            <p className="text-muted-foreground">{getSongsCountLabel(count)}</p>
          )}
        </div>
        <RoleGuard roles={['admin']}>
          <div className="flex shrink-0 gap-2">
            <CategoriesLink />
            <LibrettiLink />
            <MassSettingsLink />
            <AddSongLink />
          </div>
        </RoleGuard>
      </header>

      {/* Recherche, puis le livret (KAN-96) et la messe chantée (KAN-99) sur la
          même ligne dès `lg`, qui passe à la ligne quand la place manque (entre
          1024 et 1280 px avec la barre latérale) ; les pastilles des catégories
          dessous. La maquette web mettait les pastilles à droite de la
          recherche : avec trois champs, elles n'y tiennent plus (revue de la PR),
          en attendant la fenêtre de filtres de KAN-102. Un nombre seul trouve
          la page (KAN-96). */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-3">
          <SearchField
            value={filters.search}
            onChange={filters.setSearch}
            placeholder="Rechercher un chant"
            label="Rechercher un chant : titre, nom usuel, auteur, cote, page, livret, catégorie, messe chantée ou paroles"
            className="lg:w-80"
          />
          {libretti.data && libretti.data.length > 0 ? (
            <FilterSelect
              label="Livret"
              allLabel="Tous les livrets"
              options={libretti.data}
              value={filters.libretto}
              onChange={filters.setLibretto}
              className="lg:w-64"
            />
          ) : null}
          {massSettings.data && massSettings.data.length > 0 ? (
            <FilterSelect
              label="Messe chantée"
              allLabel="Toutes"
              options={massSettings.data}
              value={filters.massSetting}
              onChange={filters.setMassSetting}
              className="lg:w-80"
            />
          ) : null}
        </div>
        {categories.data && categories.data.length > 0 ? (
          <CategoryFilter
            categories={categories.data}
            value={filters.category}
            onChange={filters.setCategory}
          />
        ) : null}
      </div>

      <SongsResults
        query={songs}
        filtered={filters.filtered}
        librettoId={filters.libretto}
        onPageChange={filters.setPage}
      />
    </>
  );
}
