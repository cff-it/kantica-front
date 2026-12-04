import type { Paginated } from '@/types';

// SongListItemResource : une ligne du répertoire (`GET /api/songs`), ce que la
// liste affiche. Le chant complet (notes, strophes, droits) est servi par
// SongDetailResource, pour la fiche (KAN-25) : voir `SongDetail`.
export type SongListItem = {
  id: number;
  title: string;
  author: string | null;
  reference: string | null;
  // Nom usuel qui a fait trouver le chant pendant une recherche (KAN-98),
  // affiché sous le titre ; null quand le titre ou l'auteur suffisent. Absent
  // d'un back antérieur à KAN-98 : rien ne s'affiche.
  matched_alias?: string | null;
  // Relations conditionnelles côté back (`whenLoaded`) : toujours chargées par
  // la liste.
  categories?: SongCategory[];
  // Page du chant dans chaque livret (KAN-96), dans l'ordre des livrets.
  libretti?: SongLibretto[];
  // Messe chantée (KAN-99), sans ses chants ; null si le chant n'en a pas.
  mass_setting?: MassSetting | null;
  // Boutons rapides (KAN-100) : premier lien (« Écouter ») et première
  // partition visible (« Partition », jamais une masquée) ; null sans l'un ou
  // l'autre.
  first_link?: { url: string; type: SongLinkType } | null;
  first_score?: { id: number; name: string; url: string } | null;
  // Recherche (KAN-101) : où le chant a été trouvé ; null sans recherche.
  match?: SongSearchMatch | null;
  // Dernière fois chanté (KAN-103) : date de la messe la plus récente, jusqu'au
  // jour de la chorale compris (`AAAA-MM-JJ`) ; null s'il n'a jamais été
  // chanté. Toujours renvoyée ; affichée si le compte l'a choisie.
  last_sung_at?: string | null;
  // Suggéré pour l'élément que l'on remplit (KAN-108) : il a sa catégorie de
  // l'ordinaire ou le temps liturgique de la messe. Faux sans contexte.
  suggested?: boolean;
};

// Contexte des suggestions du choix d'un chant (KAN-108) : la catégorie de
// l'ordinaire de l'élément (ou null) et le temps liturgique de la messe.
export type SongSuggestionContext = {
  categoryId: number | null;
  season: 'advent' | 'christmas' | 'lent' | 'easter' | 'ordinary';
};

// Champ où la recherche a trouvé un chant (KAN-101).
export type SongMatchField =
  | 'title'
  | 'alias'
  | 'page'
  | 'author'
  | 'reference'
  | 'category'
  | 'libretto'
  | 'mass_setting'
  | 'lyrics';

// Ce qui a fait trouver un chant (`match` de `SongListItemResource`, KAN-101) :
// les champs où les mots ont été trouvés, et l'extrait des paroles quand il a
// fallu les chercher.
export type SongSearchMatch = {
  found_in: SongMatchField[];
  excerpt: string | null;
};

// Type d'un lien (KAN-100), déduit de son adresse par le back.
export type SongLinkType = 'youtube' | 'autre';

// Un lien d'un chant (`links` de `SongResource`, KAN-100) : adresse https.
export type SongLink = {
  id: number;
  url: string;
  type: SongLinkType;
};

// Une partition d'un chant (`scores` de `SongResource`, KAN-100) : nom du
// fichier déposé, type, taille en octets, masquée (seuls la voient les comptes
// qui peuvent déposer des partitions, KAN-114) et `url`, l'adresse signée et
// relative qui l'ouvre dans un nouvel onglet, sans jeton, pendant deux heures
// (dix minutes pour une partition masquée).
export type SongScore = {
  id: number;
  name: string;
  mime: string;
  size: number;
  is_masked: boolean;
  url: string;
};

// Calqué sur `MassSettingResource` (`/api/mass-settings`, KAN-99) : une messe
// chantée, son nom unique et son compositeur. `songs_count` et `songs` (par
// titre) quand le back les charge : liste des messes chantées, fiche d'un
// chant (tous les chants du groupe, celui de la fiche compris).
export type MassSetting = {
  id: number;
  name: string;
  composer: string | null;
  songs_count?: number;
  songs?: { id: number; title: string }[];
};

// Corps du POST et du PUT d'une messe chantée (`MassSettingRequest`).
export type MassSettingInput = {
  name: string;
  composer: string | null;
};

// Variables de la mutation de modification d'une messe chantée.
export type UpdateMassSettingVariables = {
  id: number;
  input: MassSettingInput;
};

// Calqué sur `LibrettoResource` (`/api/libretti`, KAN-96) : un livret, son nom
// unique et la couleur de sa couverture (`#rrggbb`, en minuscules), dans
// l'ordre de création. `songs_count` n'est renvoyé que par la liste des
// livrets.
export type Libretto = {
  id: number;
  name: string;
  color: string;
  songs_count?: number;
};

// Un livret d'un chant (`libretti` de `SongResource` et de la liste) : le
// livret et la page du chant (1 à 9999).
export type SongLibretto = {
  id: number;
  name: string;
  color: string;
  page: number;
};

// Corps du POST et du PUT d'un livret (`LibrettoRequest`).
export type LibrettoInput = {
  name: string;
  color: string;
};

// Variables de la mutation de modification d'un livret.
export type UpdateLibrettoVariables = {
  id: number;
  input: LibrettoInput;
};

// Famille d'une catégorie (`SongCategoryFamily` du back, KAN-95) : temps
// liturgique (liste fixe), ordinaire de la liturgie et thème (administrables).
export type SongCategoryFamily = 'season' | 'ordinary' | 'theme';

// Familles où l'admin ajoute, modifie et supprime des catégories.
export type EditableSongCategoryFamily = Exclude<SongCategoryFamily, 'season'>;

// Calqué sur `SongCategoryResource` (`/api/song-categories` et `categories`
// d'un chant, KAN-95) : nom unique dans sa famille, couleur `#rrggbb` (en
// minuscules), `code` du temps liturgique (`advent`, `christmas`, `lent`,
// `easter`, `ordinary`) ou null. `songs_count` n'est renvoyé que par la liste
// des catégories.
export type SongCategory = {
  id: number;
  name: string;
  color: string;
  family: SongCategoryFamily;
  code: string | null;
  songs_count?: number;
};

// Corps du POST et du PUT d'une catégorie (`SongCategoryRequest`).
export type SongCategoryInput = {
  name: string;
  color: string;
  family: EditableSongCategoryFamily;
};

// Variables de la mutation de modification d'une catégorie.
export type UpdateSongCategoryVariables = {
  id: number;
  input: SongCategoryInput;
};

// Clé ajoutée à `meta` par SongController::index : nombre de cantiques de tout
// le répertoire, hors recherche (« 13 cantiques »). `meta.total`, lui, suit la
// recherche.
export type SongsMeta = {
  songs_count: number;
};

export type SongsPage = Paginated<SongListItem, SongsMeta>;

// Paramètres de `GET /api/songs` (`ListSongsRequest`) : `categories`, les
// chants qui en ont (20 au plus ; « ou » dans une famille, « et » entre
// familles, KAN-102) ; `libretto`, un livret, ses chants triés par page
// (KAN-96) ; `mass_setting`, une messe chantée (KAN-99) ; `with_score` et
// `with_video`, 1 pour « Avec partition » et « Avec vidéo » (KAN-102).
export type SongsQuery = {
  search?: string;
  categories?: number[];
  libretto?: number;
  mass_setting?: number;
  with_score?: 1;
  with_video?: 1;
  // Suggestions (KAN-108) : les chants de l'élément et du temps d'abord.
  suggest_category?: number;
  suggest_season?: SongSuggestionContext['season'];
  page?: number;
};

// Valeurs de l'enum SectionType du back (KAN-97) : couplet, refrain, ou
// « autre » avec un libellé saisi à la main (« Pont », « Coda », « Antienne »).
// L'ancien type « pont » est devenu un « autre » libellé « Pont ».
export type SectionType = 'couplet' | 'refrain' | 'autre';

// Calqué sur les sections de `SongResource` (champs en snake_case, comme
// renvoyés par l'API). `number` est le numéro saisi (Couplet 1, 2, 3), null
// s'il n'y en a pas, et `label` le libellé saisi d'une strophe « autre » : ce
// sont eux que relit le formulaire. `display_number` et `display_label` sont
// calculés par le back (KAN-97) : le numéro et le libellé affichés au-dessus de
// la strophe (« Couplet 2 », « Refrain », « Refrain 2 », « Pont »).
// `position` est le rang dans le chant.
export type SongSection = {
  id: number;
  uuid: string;
  type: SectionType;
  label: string | null;
  number: number | null;
  display_number: number | null;
  display_label: string;
  text: string;
  position: number;
};

// Calqué sur `SongResource` (réponse du POST et du PUT ; base de
// `SongDetail`). `sections` est chargé par ces routes et par la fiche.
export type Song = {
  id: number;
  uuid: string;
  title: string;
  author: string | null;
  reference: string | null;
  notes: string | null;
  // Noms usuels (KAN-98), dans l'ordre de saisie : « Aussi appelé » sur la
  // fiche. Toujours renvoyés depuis KAN-98 (colonne du chant), liste vide sans
  // nom usuel ; optionnels pour un back antérieur (revue de la PR).
  aliases?: string[];
  // Catégories (KAN-95), dans l'ordre de l'écran « Catégories » : temps
  // liturgiques, ordinaire de la liturgie, thèmes.
  categories?: SongCategory[];
  // Page du chant dans chaque livret (KAN-96), dans l'ordre des livrets.
  libretti?: SongLibretto[];
  // Messe chantée (KAN-99) avec ses chants sur la fiche ; null si le chant
  // n'en a pas.
  mass_setting?: MassSetting | null;
  // Liens et partitions (KAN-100) : les partitions masquées ne sont renvoyées
  // qu'aux comptes qui peuvent déposer des partitions (KAN-114).
  links?: SongLink[];
  scores?: SongScore[];
  sections?: SongSection[];
  created_at: string;
  updated_at: string;
};

// Calqué sur `SongDetailResource` (`GET /api/songs/{id}`, la fiche et le
// formulaire de modification) : le cantique de `SongResource` et `can`.
// `can.update` dit si le compte connecté peut modifier le cantique (droit
// « gérer le répertoire », KAN-114) : la fiche affiche ou masque son crayon.
// `can.manage_scores` dit s'il peut déposer des partitions (KAN-114) : sans
// `update`, la fiche ouvre « Partitions du chant ». L'historique d'usage
// (`usage`) n'est pas typé : aucune maquette ne l'affiche.
export type SongDetail = Song & {
  can: {
    update: boolean;
    manage_scores: boolean;
  };
};

// Corps du POST et du PUT d'un cantique (`SongRequest`). Le PUT est complet :
// un champ absent est effacé, `notes` comprises (voir `toSongInput`).
export type SongInput = {
  title: string;
  author: string | null;
  reference: string | null;
  notes: string | null;
  // Noms usuels (KAN-98) : la liste remplace les précédents.
  aliases: string[];
  // Catégories (KAN-95) : la liste remplace les précédentes, vide pour n'en
  // garder aucune.
  category_ids: number[];
  // Pages dans les livrets (KAN-96) : la liste remplace les précédentes, vide
  // pour n'en garder aucune.
  libretti: { libretto_id: number; page: number }[];
  // Messe chantée (KAN-99), une au plus ; null pour aucune.
  mass_setting_id: number | null;
  // Liens (KAN-100) : la liste remplace les précédents.
  links: { url: string }[];
  sections: SongSectionPayload[];
};

// Variables de la mutation de modification : l'identifiant va dans l'adresse.
export type UpdateSongVariables = {
  id: number;
  input: SongInput;
};

// Une section dans le corps du POST et du PUT d'un cantique (`SongRequest`) :
// `id` est absent pour une section nouvelle. La liste est complète et
// ordonnée : son ordre est la position des sections, et une section absente de
// la liste est supprimée.
export type SongSectionPayload = {
  id?: number;
  type: SectionType;
  // Libellé d'une strophe « autre » ; absent pour un couplet ou un refrain (le
  // back le refuse).
  label?: string;
  number: number | null;
  text: string;
};
