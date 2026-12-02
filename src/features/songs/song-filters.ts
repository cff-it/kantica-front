import type { Libretto, MassSetting, SongCategory, SongsQuery } from './types';
import { getAliasKey } from './utils';

// Filtres du répertoire (KAN-102) : catégories (« ou » dans une famille, « et »
// entre familles, appliqué par le back), un livret, une messe chantée, avec
// partition, avec vidéo. Fonctions pures.
export type SongFilters = {
  categories: number[];
  libretto?: number;
  massSetting?: number;
  withScore: boolean;
  withVideo: boolean;
};

// Catégories choisies au plus, comme le back (`categories[]`, 422 au-delà).
export const MAX_FILTER_CATEGORIES = 20;

export const NO_FILTERS: SongFilters = {
  categories: [],
  withScore: false,
  withVideo: false,
};

// Listes chargées, d'où viennent les noms des filtres.
export type SongFilterLists = {
  categories?: SongCategory[];
  libretti?: Libretto[];
  massSettings?: MassSetting[];
};

// Nombre de filtres actifs (bouton « Filtrer »).
export function countFilters(filters: SongFilters): number {
  return (
    filters.categories.length +
    (filters.libretto === undefined ? 0 : 1) +
    (filters.massSetting === undefined ? 0 : 1) +
    (filters.withScore ? 1 : 0) +
    (filters.withVideo ? 1 : 0)
  );
}

// Filtres sans les choix absents des listes chargées (supprimés entre-temps,
// ici ou par un autre admin) : la liste resterait sinon filtrée sur un
// identifiant inconnu, sans pastille pour en sortir (revue de la PR de KAN-95).
// Une liste pas encore chargée ne retire rien.
export function pruneFilters(
  filters: SongFilters,
  lists: SongFilterLists,
): SongFilters {
  const known = (ids: { id: number }[] | undefined, id: number | undefined) =>
    id !== undefined && (ids === undefined || ids.some((item) => item.id === id))
      ? id
      : undefined;

  return {
    ...filters,
    categories: filters.categories.filter(
      (id) =>
        lists.categories === undefined ||
        lists.categories.some((category) => category.id === id),
    ),
    libretto: known(lists.libretti, filters.libretto),
    massSetting: known(lists.massSettings, filters.massSetting),
  };
}

// Requête du répertoire (`GET /api/songs`) : recherche retardée, filtres, page.
export function toSongsQuery(
  search: string,
  filters: SongFilters,
  page: number,
): SongsQuery {
  return {
    search: search || undefined,
    categories: filters.categories.length > 0 ? filters.categories : undefined,
    libretto: filters.libretto,
    mass_setting: filters.massSetting,
    with_score: filters.withScore ? 1 : undefined,
    with_video: filters.withVideo ? 1 : undefined,
    page,
  };
}

// Recherche et filtres du répertoire dans l'adresse (KAN-102 : lien
// partageable, retour arrière) : `?search=gloria&categories=2&categories=7
// &libretto=1&mass_setting=3&with_score=1&with_video=1`. Un identifiant
// illisible est ignoré.
export function readSongFilterParams(params: URLSearchParams): {
  search: string;
  filters: SongFilters;
} {
  const id = (value: string | null) =>
    value !== null && /^[1-9]\d{0,17}$/.test(value) ? Number(value) : undefined;
  const categories = params
    .getAll('categories')
    .map(id)
    .filter((value) => value !== undefined);

  return {
    search: params.get('search') ?? '',
    filters: {
      // Une adresse modifiée à la main ne dépasse pas la limite du back.
      categories: [...new Set(categories)].slice(0, MAX_FILTER_CATEGORIES),
      libretto: id(params.get('libretto')),
      massSetting: id(params.get('mass_setting')),
      withScore: params.get('with_score') === '1',
      withVideo: params.get('with_video') === '1',
    },
  };
}

export function writeSongFilterParams(
  search: string,
  filters: SongFilters,
): URLSearchParams {
  const params = new URLSearchParams();
  const set = (key: string, value: string | number | undefined | false) => {
    if (value !== undefined && value !== false && value !== '') {
      params.set(key, String(value));
    }
  };

  set('search', search);
  filters.categories.forEach((id) => params.append('categories', String(id)));
  set('libretto', filters.libretto);
  set('mass_setting', filters.massSetting);
  set('with_score', filters.withScore && 1);
  set('with_video', filters.withVideo && 1);

  return params;
}

// Un filtre actif, en pastille sous la recherche : son nom, sa couleur (une
// catégorie, un livret) et les filtres sans lui.
export type ActiveSongFilter = {
  key: string;
  label: string;
  color?: string;
  without: SongFilters;
};

export function getActiveFilters(
  filters: SongFilters,
  lists: SongFilterLists,
): ActiveSongFilter[] {
  const items: ActiveSongFilter[] = [];

  for (const id of filters.categories) {
    const category = lists.categories?.find((item) => item.id === id);

    if (category) {
      items.push({
        key: `category-${id}`,
        label: category.name,
        color: category.color,
        without: {
          ...filters,
          categories: filters.categories.filter((item) => item !== id),
        },
      });
    }
  }

  const libretto = lists.libretti?.find(({ id }) => id === filters.libretto);

  if (libretto) {
    items.push({
      key: 'libretto',
      label: libretto.name,
      color: libretto.color,
      without: { ...filters, libretto: undefined },
    });
  }

  const massSetting = lists.massSettings?.find(
    ({ id }) => id === filters.massSetting,
  );

  if (massSetting) {
    items.push({
      key: 'mass-setting',
      label: massSetting.name,
      without: { ...filters, massSetting: undefined },
    });
  }

  if (filters.withScore) {
    items.push({
      key: 'with-score',
      label: 'Avec partition',
      without: { ...filters, withScore: false },
    });
  }

  if (filters.withVideo) {
    items.push({
      key: 'with-video',
      label: 'Avec vidéo',
      without: { ...filters, withVideo: false },
    });
  }

  return items;
}

// Un nom de filtre correspond-il à la recherche de la fenêtre « Filtrer » ?
// Sans tenir compte de la casse ni des accents, comme les noms usuels.
export function matchesFilterSearch(label: string, search: string): boolean {
  return getAliasKey(label).includes(getAliasKey(search));
}

// « Afficher 12 chants », « Afficher 1 chant », « Fermer (aucun chant) » :
// bouton qui ferme la fenêtre « Filtrer ».
export function getShowResultsLabel(total: number | undefined): string {
  if (total === undefined) {
    return 'Afficher les chants';
  }

  if (total === 0) {
    return 'Fermer (aucun chant)';
  }

  return `Afficher ${total} chant${total > 1 ? 's' : ''}`;
}
