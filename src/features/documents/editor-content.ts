import type { DocumentNode } from './types';

const EMPTY_PARAGRAPH: DocumentNode = { type: 'paragraph' };

function isEmptyParagraph(node: DocumentNode | undefined): boolean {
  return node?.type === 'paragraph' && !node.content?.length;
}

// Contenu ouvert dans l'éditeur : il finit toujours par un paragraphe, sinon on
// ne pourrait plus écrire sous un tableau ou un saut de page.
export function toEditorContent(content: DocumentNode | null): DocumentNode {
  const blocks = content?.content ?? [];

  return {
    type: 'doc',
    content:
      blocks.at(-1)?.type === 'paragraph' ? blocks : [...blocks, EMPTY_PARAGRAPH],
  };
}

// Contenu enregistré : sans les paragraphes vides de la fin, qui ajouteraient du
// blanc au PDF.
export function toSavedContent(content: DocumentNode): DocumentNode {
  const blocks = [...(content.content ?? [])];

  while (blocks.length > 1 && isEmptyParagraph(blocks.at(-1))) {
    blocks.pop();
  }

  return { type: 'doc', content: blocks };
}
