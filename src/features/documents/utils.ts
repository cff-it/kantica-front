import { paths } from '@/lib/paths';

import type { DocumentFormInput } from './schemas';
import type {
  ChoirDocument,
  DocumentCategory,
  DocumentEvent,
  DocumentInfoInput,
} from './types';

const PDF_MAX_BYTES = 10 * 1024 * 1024;

// PDF accepté avant l'envoi : le back lit le contenu, c'est lui qui tranche.
export function getPdfFileRefusal(file: File): string | null {
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
    return 'Le document doit être un PDF.';
  }

  return file.size > PDF_MAX_BYTES
    ? 'Le PDF ne peut pas dépasser 10 Mo.'
    : null;
}

// Adresse signée posable dans un `href` : relative à l'appli seulement (ni
// `//autre-site` ni `/\autre-site`), défense en profondeur.
export function isSafeFileUrl(url: string): boolean {
  return /^\/(?![/\\])/.test(url);
}

// Lien d'un document rédigé : web, mail ou téléphone, comme le back
// (`DocumentContent`) ; jamais `javascript:`.
export function isSafeLinkHref(href: string): boolean {
  return /^(https?:\/\/|mailto:|tel:)\S+$/i.test(href);
}

// Adresse tapée dans « Lien » : « kantica.mg » devient `https://`, une adresse
// mail `mailto:`. `null` : pas une adresse.
export function toLinkHref(value: string): string | null {
  const text = value.trim();

  if (isSafeLinkHref(text)) {
    return text;
  }

  if (/^[^\s@:/]+@[^\s@:/]+\.[^\s@:/]+$/.test(text)) {
    return `mailto:${text}`;
  }

  return /^[^\s:/]+\.[^\s:/]{2,}(\/\S*)?$/.test(text) ? `https://${text}` : null;
}

// Titre proposé pour un PDF : le nom du fichier, sans extension ni tirets bas.
export function getTitleFromFileName(name: string): string {
  return name
    .replace(/\.pdf$/i, '')
    .replace(/_+/g, ' ')
    .trim()
    .slice(0, 150);
}

const EDITABLE_SUFFIX = ' (version modifiable)';

export function getEditableTitle(title: string): string {
  return `${title.slice(0, 150 - EDITABLE_SUFFIX.length)}${EDITABLE_SUFFIX}`;
}

// Valeurs de départ du formulaire : celles du document, sinon l'événement depuis
// lequel il est ajouté, avec la catégorie des événements.
export function getDocumentFormDefaults(
  document: ChoirDocument | undefined,
  categories: DocumentCategory[],
  event?: DocumentEvent,
): DocumentFormInput {
  const category =
    document?.category ??
    (event ? categories.find(({ code }) => code === 'event') : undefined);

  return {
    title: document?.title ?? '',
    description: document?.description ?? '',
    document_category_id: category ? String(category.id) : '',
    event_uuid: document?.event?.uuid ?? event?.uuid ?? '',
  };
}

// L'événement ne part qu'avec la catégorie des événements : le back le refuse
// ailleurs, et son champ n'est alors plus à l'écran.
export function toDocumentInfo(
  values: DocumentFormInput,
  categories: DocumentCategory[],
): DocumentInfoInput {
  const id = Number(values.document_category_id);
  const isEvent = categories.some(
    (category) => category.id === id && category.code === 'event',
  );

  return {
    title: values.title,
    description: values.description || null,
    document_category_id: id,
    event_uuid: isEvent && values.event_uuid ? values.event_uuid : null,
  };
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

// Recherche dans le titre, la description et le nom de l'événement, sans
// accents ni majuscules ; chaque mot doit s'y trouver.
export function matchesSearch(document: ChoirDocument, search: string): boolean {
  const text = normalize(
    [document.title, document.description, document.event?.name]
      .filter(Boolean)
      .join(' '),
  );

  return normalize(search)
    .split(/\s+/)
    .every((word) => text.includes(word));
}

// « 1 document », « 3 documents ».
export function formatDocumentsCount(count: number): string {
  return `${count} ${count > 1 ? 'documents' : 'document'}`;
}

// Retour d'un document : la page quittée (liste filtrée ou fiche d'un
// événement), posée par le lien (`state.from`), sinon la liste.
export function readDocumentsReturnPath(state: unknown): string {
  const from =
    typeof state === 'object' && state !== null && 'from' in state
      ? state.from
      : undefined;

  return typeof from === 'string' &&
    (from === paths.documents ||
      from.startsWith(`${paths.documents}?`) ||
      from.startsWith(`${paths.events}/`))
    ? from
    : paths.documents;
}
