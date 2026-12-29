import { mergeAttributes, Node, type Extensions } from '@tiptap/core';
import Highlight from '@tiptap/extension-highlight';
import { TableKit } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import { Color, FontSize, TextStyle } from '@tiptap/extension-text-style';
import StarterKit from '@tiptap/starter-kit';

import {
  getScreenFontSize,
  readPastedColor,
  readPastedFontSize,
} from './editor-styles';
import { isSafeLinkHref } from './utils';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    pageBreak: {
      setPageBreak: () => ReturnType;
    };
  }
}

// Saut de page : la suite commence sur une nouvelle page du PDF.
const PageBreak = Node.create({
  name: 'pageBreak',
  group: 'block',
  parseHTML: () => [{ tag: 'div[data-page-break]' }],
  renderHTML: ({ HTMLAttributes }) => [
    'div',
    mergeAttributes(HTMLAttributes, {
      'data-page-break': '',
      class: 'document-page-break',
    }),
    'Saut de page',
  ],
  addCommands() {
    return {
      setPageBreak:
        () =>
        ({ chain }) =>
          chain()
            .insertContent([{ type: this.name }, { type: 'paragraph' }])
            .run(),
    };
  },
});

// Couleur et taille ramenées à ce que le back garde (`#rrggbb`, points) dès le
// collage : la barre d'outils les reconnaît.
const DocumentColor = Color.extend({
  addGlobalAttributes: () => [
    {
      types: ['textStyle'],
      attributes: {
        color: {
          default: null,
          parseHTML: (element) => readPastedColor(element.style.color),
          renderHTML: ({ color }) =>
            color ? { style: `color: ${color}` } : {},
        },
      },
    },
  ],
});

const DocumentFontSize = FontSize.extend({
  addGlobalAttributes: () => [
    {
      types: ['textStyle'],
      attributes: {
        fontSize: {
          default: null,
          parseHTML: (element) => readPastedFontSize(element.style.fontSize),
          renderHTML: ({ fontSize }) => {
            const size = getScreenFontSize(fontSize);

            return size ? { style: `font-size: ${size}` } : {};
          },
        },
      },
    },
  ],
});

const DocumentHighlight = Highlight.extend({
  addAttributes: () => ({
    color: {
      default: null,
      parseHTML: (element) => readPastedColor(element.style.backgroundColor),
      renderHTML: ({ color }) =>
        color ? { style: `background-color: ${color}; color: inherit` } : {},
    },
  }),
});

// Éléments et styles de l'éditeur : les mêmes que ceux du back
// (`DocumentContent`), qui refuse tout autre élément. Un élément ajouté ici
// s'ajoute aussi là-bas, dans l'export PDF (`DocumentHtml`) et dans la page de
// lecture (`DocumentContentView`).
export const DOCUMENT_EXTENSIONS: Extensions = [
  StarterKit.configure({
    code: false,
    codeBlock: false,
    heading: { levels: [1, 2, 3] },
    // Un paragraphe est ajouté à l'ouverture si besoin (`editor-content.ts`) :
    // ajouté par l'éditeur, il compterait comme une modification.
    trailingNode: false,
    link: {
      openOnClick: false,
      defaultProtocol: 'https',
      isAllowedUri: (url) => isSafeLinkHref(url),
    },
  }),
  TextStyle,
  DocumentColor,
  DocumentFontSize,
  DocumentHighlight.configure({ multicolor: true }),
  TextAlign.configure({
    types: ['heading', 'paragraph'],
    alignments: ['left', 'center', 'right', 'justify'],
  }),
  TableKit.configure({ table: { resizable: true, cellMinWidth: 48 } }),
  PageBreak,
];
