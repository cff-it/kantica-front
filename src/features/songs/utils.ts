import { isAxiosError } from 'axios';

import type { SongListColumn } from '@/features/profile';

import type { SongListItem, SongMatchField } from './types';

// Sous-titre du répertoire : « 13 cantiques ». Porte sur tout le répertoire,
// pas sur le résultat de la recherche.
export function getSongsCountLabel(count: number): string {
  return `${count} chant${count > 1 ? 's' : ''}`;
}

// Informations que le choix d'un chant montre toujours sous le titre
// (`getSongAuthorAndCategories`), quelles que soient les préférences du compte.
export const PICKER_DETAILS: readonly SongListColumn[] = [
  'author',
  'categories',
];

// « Abbé Pellegrin · Avent · Marial » : auteur et catégories d'un chant
// (KAN-95), chaque partie omise si elle manque. Choix d'un chant et
// composition des messes (KAN-7).
export function getSongAuthorAndCategories(song: {
  author: string | null;
  categories?: { name: string }[];
}): string {
  return [
    song.author,
    ...(song.categories ?? []).map((category) => category.name),
  ]
    .filter(Boolean)
    .join(' · ');
}

// Clé de comparaison d'un nom usuel (KAN-98), comme le back (`Str::ascii` en
// minuscules) : « Minuit, chrétiens » et « MINUIT, CHRETIENS » sont le même nom.
export function getAliasKey(alias: string): string {
  return alias
    .trim()
    .toLocaleLowerCase('fr')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

// « Aussi appelé « Minuit, chrétiens » » : le nom usuel qui a fait trouver un
// chant (KAN-98), sous son titre dans le répertoire et le choix d'un chant.
export function getMatchedAliasLabel(alias: string): string {
  return `Aussi appelé « ${alias} »`;
}

// Information qui a fait trouver un chant sans être déjà sur sa ligne (KAN-101) :
// « Auteur : John Francis Wade », « Catégories : Noël, Entrée », « Cote 041 »,
// le nom de ses livrets, « Messe chantée : Messe des anges (Solesmes) ». Titre,
// nom usuel et page se voient toujours, les paroles ont leur extrait ; auteur,
// catégories, messe chantée et cote ne sont rappelés que si la ligne ne les
// montre pas (`shown` : les informations choisies dans « Préférences »,
// KAN-103). null s'il n'y a rien à ajouter.
export function getSearchHint(
  song: SongListItem,
  shown: readonly SongListColumn[],
): string | null {
  const found = song.match?.found_in ?? [];
  const massSetting = song.mass_setting;
  const categories = song.categories ?? [];
  const hidden = (field: SongMatchField, column: SongListColumn) =>
    found.includes(field) && !shown.includes(column);
  const parts = [
    hidden('author', 'author') && song.author
      ? `Auteur : ${song.author}`
      : null,
    hidden('category', 'categories') && categories.length > 0
      ? `${categories.length > 1 ? 'Catégories' : 'Catégorie'} : ${categories.map(({ name }) => name).join(', ')}`
      : null,
    hidden('reference', 'reference') && song.reference
      ? `Cote ${song.reference}`
      : null,
    found.includes('libretto') && song.libretti && song.libretti.length > 0
      ? song.libretti.map(({ name }) => name).join(', ')
      : null,
    hidden('mass_setting', 'mass_setting') && massSetting
      ? `Messe chantée : ${massSetting.name}${massSetting.composer ? ` (${massSetting.composer})` : ''}`
      : null,
  ].filter((part) => part !== null);

  return parts.length > 0 ? parts.join(' · ') : null;
}

const lastSungFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

// « 29 nov. 2026 » : dernière fois qu'un chant a été chanté (KAN-103). La date
// d'une messe (`AAAA-MM-JJ`) est lue en UTC : sans heure, elle ne doit pas
// changer de jour selon le fuseau de l'appareil.
export function formatLastSung(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return value;
  }

  const [year, month, day] = match.slice(1).map(Number);

  return lastSungFormatter.format(new Date(Date.UTC(year, month - 1, day)));
}

// Identifiant d'un cantique lu dans l'adresse : entier positif, rien d'autre.
// `undefined` sinon : l'écran affiche « introuvable » sans appeler le back.
export function parseSongId(value: string | undefined): number | undefined {
  return value && /^[1-9]\d*$/.test(value) ? Number(value) : undefined;
}

// Champs où le formulaire affiche une erreur 422 : titre, auteur, cote, la
// liste des noms usuels (KAN-98, sous le champ), la
// liste des strophes (« au moins une strophe »), le texte, le numéro et le
// libellé (KAN-97) de chaque strophe, et la page de chaque livret (KAN-96).
const SHOWN_FIELD =
  /^(title|author|reference|aliases|sections|sections\.\d+\.(text|number|label)|libretti\.\d+\.page|links\.\d+\.url)$/;

// Premier message d'une 422 sur un champ que le formulaire n'affiche pas (par
// exemple `sections.2.id` : une section retirée par un autre admin entre-temps).
// Posée sur un champ sans écran, l'erreur resterait invisible et chaque nouvel
// essai échouerait pareil : l'appelant en fait une notification. `null` pour
// toute autre erreur.
export function getHiddenValidationMessage(error: unknown): string | null {
  if (!isAxiosError<{ errors?: Record<string, string[]> }>(error)) {
    return null;
  }

  if (error.response?.status !== 422) {
    return null;
  }

  const hidden = Object.entries(error.response.data?.errors ?? {}).find(
    ([field]) => !SHOWN_FIELD.test(field),
  );

  return hidden?.[1][0] ?? null;
}

// Refus d'une catégorie elle-même (422 sur `category`, KAN-95) : un temps
// liturgique ne se modifie ni ne se supprime. Le champ n'existe pas dans le
// formulaire : l'appelant en fait une notification. `null` pour toute autre
// erreur.
export function getCategoryRefusal(error: unknown): string | null {
  if (
    !isAxiosError<{ errors?: Record<string, string[]> }>(error) ||
    error.response?.status !== 422
  ) {
    return null;
  }

  return error.response.data?.errors?.category?.[0] ?? null;
}
