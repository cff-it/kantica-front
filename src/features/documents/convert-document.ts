import { createDocument } from './api/create-document';
import { getDocument } from './api/get-document';
import { getDocumentFile } from './api/get-document-file';
import { NoTextInPdfError } from './errors';
import type { DocumentDetail } from './types';
import { getEditableTitle } from './utils';

// Reprend le texte d'un PDF importé dans un nouveau document rédigé, en
// brouillon ; l'original ne change pas. Le document est relu d'abord : son
// adresse signée a pu expirer. Le lecteur de PDF (pdf.js, lourd) n'est chargé
// qu'ici.
export async function convertDocument(uuid: string): Promise<DocumentDetail> {
  const document = await getDocument(uuid);

  if (!document.file) {
    throw new Error('Ce document n\'est pas un PDF importé.');
  }

  const [bytes, { extractPdfContent }] = await Promise.all([
    getDocumentFile(document.file.url),
    import('./pdf-content'),
  ]);
  const content = await extractPdfContent(bytes);

  if (!content) {
    throw new NoTextInPdfError();
  }

  return createDocument({
    info: {
      title: getEditableTitle(document.title),
      description: document.description,
      document_category_id: document.category.id,
      event_uuid: document.event?.uuid ?? null,
    },
    content,
  });
}
