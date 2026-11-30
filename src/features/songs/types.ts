import type { Paginated } from '@/types';

// SongListItemResource : une ligne du répertoire (`GET /api/songs`), ce que la
// liste affiche. Le cantique complet (notes, sections, droits) est servi par
// SongDetailResource, pour la fiche (KAN-25) : voir `SongDetail`.
export type SongListItem = {
  id: number;
  title: string;
  author: string | null;
  reference: string | null;
  // Relation conditionnelle côté back (`whenLoaded`) : toujours chargée par la
  // liste.
  themes?: LiturgicalTheme[];
};

// Calqué sur `LiturgicalThemeResource` (`/api/liturgical-themes` et `themes`
// d'un cantique, KAN-23) : thème administré par l'admin, nom unique et couleur
// libre (`#rrggbb`, en minuscules).
export type LiturgicalTheme = {
  id: number;
  name: string;
  color: string;
};

// Corps du POST et du PUT d'un thème (`LiturgicalThemeRequest`).
export type LiturgicalThemeInput = {
  name: string;
  color: string;
};

// Variables de la mutation de modification d'un thème.
export type UpdateLiturgicalThemeVariables = {
  id: number;
  input: LiturgicalThemeInput;
};

// Clé ajoutée à `meta` par SongController::index : nombre de cantiques de tout
// le répertoire, hors recherche (« 13 cantiques »). `meta.total`, lui, suit la
// recherche.
export type SongsMeta = {
  songs_count: number;
};

export type SongsPage = Paginated<SongListItem, SongsMeta>;

// Paramètres acceptés par ListSongsRequest. `theme` : identifiant d'un thème
// liturgique, les cantiques qui l'ont parmi d'autres (KAN-23).
export type SongsQuery = {
  search?: string;
  theme?: number;
  page?: number;
};

// Valeurs de l'enum SectionType du back. L'interface ne propose que couplet et
// refrain (maquette 04-Edition-cantique-admin) ; `pont` existe côté back et
// reste lisible et conservé s'il est déjà enregistré.
export type SectionType = 'couplet' | 'refrain' | 'pont';

// Calqué sur les sections de `SongResource` (champs en snake_case, comme
// renvoyés par l'API). `number` est le numéro saisi (Couplet 1, 2, 3), null
// s'il n'y en a pas : c'est lui que relit le formulaire. `display_number` est
// le numéro de la pastille de la fiche (KAN-25), calculé par le back : le
// numéro saisi, sinon la suite du couplet précédent ; null pour un refrain ou
// un pont. `position` est le rang dans le cantique.
export type SongSection = {
  id: number;
  uuid: string;
  type: SectionType;
  number: number | null;
  display_number: number | null;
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
  // Thèmes liturgiques (KAN-23), dans l'ordre de la liste des thèmes.
  themes?: LiturgicalTheme[];
  sections?: SongSection[];
  created_at: string;
  updated_at: string;
};

// Calqué sur `SongDetailResource` (`GET /api/songs/{id}`, la fiche et le
// formulaire de modification) : le cantique de `SongResource` et `can`.
// `can.update` dit si le compte connecté peut modifier le cantique (admin
// seulement) : la fiche affiche ou masque son crayon. L'historique d'usage
// (`usage`) n'est pas typé : aucune maquette ne l'affiche.
export type SongDetail = Song & {
  can: {
    update: boolean;
  };
};

// Corps du POST et du PUT d'un cantique (`SongRequest`). Le PUT est complet :
// un champ absent est effacé, `notes` comprises (voir `toSongInput`).
export type SongInput = {
  title: string;
  author: string | null;
  reference: string | null;
  notes: string | null;
  // Thèmes liturgiques (KAN-23) : la liste remplace les précédents, vide pour
  // n'en garder aucun.
  theme_ids: number[];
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
  number: number | null;
  text: string;
};
