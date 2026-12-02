import type { SongListColumn } from './types';

// Informations de la liste du répertoire (KAN-103), dans l'ordre des colonnes
// du tableau, avec ce que chacune montre (écran « Préférences »).
export const SONG_LIST_COLUMN_OPTIONS: readonly {
  value: SongListColumn;
  label: string;
  description?: string;
}[] = [
  { value: 'author', label: 'Auteur' },
  {
    value: 'categories',
    label: 'Catégories',
    description: 'Temps liturgique, ordinaire de la liturgie, thèmes',
  },
  {
    value: 'mass_setting',
    label: 'Messe chantée',
    description: 'La messe dont le chant fait partie',
  },
  { value: 'reference', label: 'Cote', description: 'Code SECLI ou autre' },
  {
    value: 'last_sung',
    label: 'Dernière fois chanté',
    description: 'Date de la dernière messe où il a été chanté',
  },
];

// Sans choix enregistré, ou si les préférences n'ont pas pu être lues : auteur
// et catégories, comme le back.
export const DEFAULT_SONG_LIST_COLUMNS: readonly SongListColumn[] = [
  'author',
  'categories',
];

// La liste avec ou sans une information, dans l'ordre des colonnes.
export function toggleSongListColumn(
  columns: readonly SongListColumn[],
  column: SongListColumn,
  shown: boolean,
): SongListColumn[] {
  return SONG_LIST_COLUMN_OPTIONS.map(({ value }) => value).filter((value) =>
    value === column ? shown : columns.includes(value),
  );
}

// « Taille normale », « Plus grande (+2) », « Plus petite (−1) » : cran de la
// taille des paroles.
export function getLyricsStepLabel(step: number): string {
  if (step === 0) {
    return 'Taille normale';
  }

  return step > 0 ? `Plus grande (+${step})` : `Plus petite (−${-step})`;
}
