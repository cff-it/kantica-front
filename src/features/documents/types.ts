// Types calqués sur les Resources du back (`DocumentResource`,
// `DocumentDetailResource`, `DocumentCategoryResource`). Les champs restent en
// snake_case, comme renvoyés par l'API.

// Catégorie de documents. `code` vaut `event` pour « Événementiel » (ses
// documents peuvent être liés à un événement ; elle ne se supprime pas), null
// sinon. `documents_count`, brouillons compris : seulement pour qui gère la
// documentation.
export type DocumentCategory = {
  id: number;
  name: string;
  code: 'event' | null;
  documents_count?: number;
};

// Rédigé dans Kantica, ou PDF importé tel quel.
export type DocumentKind = 'written' | 'imported';

export type DocumentEvent = {
  uuid: string;
  name: string;
  date_start: string;
};

// PDF d'un document importé ; `url` est une adresse signée, de courte durée.
export type DocumentFile = {
  name: string;
  size: number;
  url: string;
};

// Un document de la liste. `published_at` null : brouillon, que seuls voient
// ceux qui gèrent la documentation. `version` change à chaque modification : une
// modification envoyée avec une version dépassée est refusée (409).
export type ChoirDocument = {
  id: number;
  uuid: string;
  title: string;
  description: string | null;
  kind: DocumentKind;
  category: DocumentCategory;
  event: DocumentEvent | null;
  file: DocumentFile | null;
  version: number;
  published_at: string | null;
  updated_at: string;
};

export type DocumentMark = {
  type: string;
  attrs?: Record<string, unknown>;
};

// Élément du contenu : le JSON de l'éditeur (TipTap), dont le back ne garde que
// les éléments et les styles connus (`DocumentContent`).
export type DocumentNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocumentNode[];
  marks?: DocumentMark[];
  text?: string;
};

// Page d'un document : `content` est null pour un PDF importé ou une page vide.
export type DocumentDetail = ChoirDocument & {
  content: DocumentNode | null;
  can: { update: boolean };
};

// Informations envoyées à l'ajout et à la modification.
export type DocumentInfoInput = {
  title: string;
  description: string | null;
  document_category_id: number;
  event_uuid: string | null;
};
