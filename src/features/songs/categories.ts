import type {
  EditableSongCategoryFamily,
  SongCategory,
  SongCategoryFamily,
} from './types';

// Catégories de chants (KAN-95) : familles et libellés. Fonctions pures.

// Ordre des familles, partout : celui de l'écran « Catégories ».
export const SONG_CATEGORY_FAMILIES: readonly SongCategoryFamily[] = [
  'season',
  'ordinary',
  'theme',
];

// Titre d'une famille (écran « Catégories », formulaire d'un chant).
export const FAMILY_TITLES: Record<SongCategoryFamily, string> = {
  season: 'Temps liturgiques',
  ordinary: 'Ordinaire de la liturgie',
  theme: 'Thèmes',
};

// Familles que l'admin administre, pour le choix de la famille d'une
// catégorie : un temps liturgique ne se crée pas.
export const EDITABLE_FAMILY_OPTIONS: readonly {
  value: EditableSongCategoryFamily;
  label: string;
}[] = [
  { value: 'ordinary', label: 'Ordinaire de la liturgie' },
  { value: 'theme', label: 'Thème' },
];

export type SongCategoryGroup = {
  family: SongCategoryFamily;
  categories: SongCategory[];
};

// Catégories rangées par famille, dans l'ordre des familles ; l'ordre reçu du
// back est gardé dans chaque famille.
export function groupByFamily(categories: SongCategory[]): SongCategoryGroup[] {
  return SONG_CATEGORY_FAMILIES.map((family) => ({
    family,
    categories: categories.filter((category) => category.family === family),
  }));
}

export function isEditableFamily(
  family: SongCategoryFamily,
): family is EditableSongCategoryFamily {
  return family !== 'season';
}

// « 12 chants », « 1 chant », « Aucun chant » : chants qui portent une
// catégorie (écran « Catégories », confirmation de suppression).
export function getCategorySongsLabel(count: number): string {
  if (count === 0) {
    return 'Aucun chant';
  }

  return `${count} chant${count > 1 ? 's' : ''}`;
}

// Sous-titre de l'écran « Catégories » : « 25 catégories ».
export function getCategoriesCountLabel(count: number): string {
  return `${count} catégorie${count > 1 ? 's' : ''}`;
}
