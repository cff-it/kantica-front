import {
  getDocument,
  GlobalWorkerOptions,
} from 'pdfjs-dist/legacy/build/pdf.mjs';
import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.mjs?worker';

import type { DocumentNode } from './types';

// Une ligne de texte du PDF : place, taille des caractères et bord droit.
export type PdfLine = {
  text: string;
  left: number;
  right: number;
  // Distance au bas de la page.
  y: number;
  size: number;
  page: number;
};

const BULLET = /^[•◦▪■●○‣·–—-]\s+/;
const PAGE_NUMBER = /^(page\s*)?\d{1,4}(\s*(\/|sur)\s*\d{1,4})?$/i;
// Une ligne assez longue pour avoir été coupée par le bord de la page.
const FULL_LINE_RATIO = 0.85;

// Numéros de page : une ligne qui ne porte que cela, tout en haut ou en bas de
// sa page.
function withoutPageNumbers(lines: PdfLine[]): PdfLine[] {
  return lines.filter((line, index) => {
    const isEdge =
      lines[index - 1]?.page !== line.page ||
      lines[index + 1]?.page !== line.page;

    return !(isEdge && PAGE_NUMBER.test(line.text));
  });
}

// Taille du texte courant : celle qui porte le plus de caractères.
function getBodySize(lines: PdfLine[]): number {
  const counts = new Map<number, number>();

  for (const { size, text } of lines) {
    counts.set(size, (counts.get(size) ?? 0) + text.length);
  }

  return [...counts].reduce((best, entry) =>
    entry[1] > best[1] ? entry : best,
  )[0];
}

function getHeadingLevel(size: number, bodySize: number): number | null {
  const ratio = size / bodySize;

  if (ratio >= 1.5) {
    return 1;
  }

  if (ratio >= 1.25) {
    return 2;
  }

  return ratio >= 1.1 ? 3 : null;
}

// Regroupe les lignes en titres (devinés à la taille), listes à puces et
// paragraphes. Un paragraphe continue tant que la ligne d'avant va jusqu'au bord
// et que l'interligne reste celui du texte ; d'une page à l'autre, tant que la
// phrase n'est pas finie. `null` sans texte (PDF scanné).
export function linesToContent(allLines: PdfLine[]): DocumentNode | null {
  const lines = withoutPageNumbers(allLines);

  if (lines.length === 0) {
    return null;
  }

  const bodySize = getBodySize(lines);
  const rightEdge = Math.max(...lines.map(({ right }) => right));
  const blocks: DocumentNode[] = [];
  let previous: PdfLine | null = null;
  let previousLevel: number | null = null;
  let current: { text: string } | null = null;

  const addBlock = (text: string, level: number | null, bullet: boolean) => {
    const node: DocumentNode = { type: 'text', text };
    const block: DocumentNode = level
      ? { type: 'heading', attrs: { level }, content: [node] }
      : { type: 'paragraph', content: [node] };

    if (!bullet) {
      blocks.push(block);
    } else {
      const item: DocumentNode = { type: 'listItem', content: [block] };
      const last = blocks.at(-1);

      if (last?.type === 'bulletList') {
        last.content?.push(item);
      } else {
        blocks.push({ type: 'bulletList', content: [item] });
      }
    }

    // `node` porte `text` : la suite du paragraphe s'y ajoute.
    current = node as { text: string };
  };

  for (const line of lines) {
    const bullet = BULLET.test(line.text);
    const text = bullet ? line.text.replace(BULLET, '') : line.text;
    const level = bullet ? null : getHeadingLevel(line.size, bodySize);
    const samePage = previous?.page === line.page;
    const continues: boolean =
      !bullet &&
      previous !== null &&
      current !== null &&
      level === previousLevel &&
      previous.right >= rightEdge * FULL_LINE_RATIO &&
      (samePage
        ? previous.y - line.y < line.size * 2
        : !/[.!?:;»]$/.test(previous.text));

    if (continues && current) {
      const running: { text: string } = current;
      running.text = `${running.text} ${text}`;
    } else {
      addBlock(text, level, bullet);
    }

    previous = line;
    previousLevel = level;
  }

  return { type: 'doc', content: blocks };
}

// Lit le texte d'un PDF ligne par ligne, dans l'ordre du fichier, et en fait le
// contenu d'un document : titres, paragraphes et puces, sans mise en page,
// tableaux ni images.
export async function extractPdfContent(
  bytes: ArrayBuffer,
): Promise<DocumentNode | null> {
  const worker = new PdfWorker();
  GlobalWorkerOptions.workerPort = worker;

  try {
    const pdf = await getDocument({ data: bytes }).promise;
    const lines: PdfLine[] = [];

    for (let page = 1; page <= pdf.numPages; page += 1) {
      const { items } = await (await pdf.getPage(page)).getTextContent();
      let line: PdfLine | null = null;
      // Longueur du morceau qui donne sa taille à la ligne : un seul mot plus
      // gros ne la change pas en titre.
      let sizedLength = 0;

      for (const item of items) {
        if (!('str' in item) || item.str === '') {
          continue;
        }

        const [, , , , left, y] = item.transform as number[];
        const size = Math.round(item.height * 2) / 2;

        // Même ligne : à la même hauteur, à un exposant près.
        if (
          line &&
          Math.abs(line.y - y) < Math.max(line.size, size) / 2 &&
          left >= line.left
        ) {
          const gap = left - line.right;
          const spaced = /\s$/.test(line.text) || /^\s/.test(item.str);
          line.text += (gap > line.size * 0.15 && !spaced ? ' ' : '') + item.str;
          line.right = left + item.width;

          if (item.str.length > sizedLength) {
            line.size = size;
            sizedLength = item.str.length;
          }
        } else if (item.str.trim() !== '') {
          line = {
            text: item.str,
            left,
            right: left + item.width,
            y,
            size,
            page,
          };
          sizedLength = item.str.length;
          lines.push(line);
        }
      }
    }

    return linesToContent(
      lines
        .map((line) => ({ ...line, text: line.text.replace(/\s+/g, ' ').trim() }))
        .filter(({ text }) => text !== ''),
    );
  } finally {
    GlobalWorkerOptions.workerPort = null;
    worker.terminate();
  }
}
