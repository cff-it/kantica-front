import type { CSSProperties, ReactNode } from 'react';

import { getScreenFontSize } from '../editor-styles';
import type { DocumentMark, DocumentNode } from '../types';
import { isSafeLinkHref } from '../utils';

function getString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function getNumber(value: unknown): number | undefined {
  return typeof value === 'number' ? value : undefined;
}

function applyMark(mark: DocumentMark, children: ReactNode): ReactNode {
  switch (mark.type) {
    case 'bold':
      return <strong>{children}</strong>;
    case 'italic':
      return <em>{children}</em>;
    case 'underline':
      return <u>{children}</u>;
    case 'strike':
      return <s>{children}</s>;
    case 'textStyle':
      return (
        <span
          style={{
            color: getString(mark.attrs?.color),
            fontSize: getScreenFontSize(mark.attrs?.fontSize),
          }}
        >
          {children}
        </span>
      );
    case 'highlight':
      return (
        <mark style={{ backgroundColor: getString(mark.attrs?.color) }}>
          {children}
        </mark>
      );
    case 'link': {
      const href = getString(mark.attrs?.href) ?? '';

      return isSafeLinkHref(href) ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ) : (
        children
      );
    }
    default:
      return children;
  }
}

function getAlignment(node: DocumentNode): CSSProperties | undefined {
  const align = node.attrs?.textAlign;

  return align === 'center' || align === 'right' || align === 'justify'
    ? { textAlign: align }
    : undefined;
}

// Largeurs des colonnes réglées dans l'éditeur, lues sur la première ligne ;
// `null` si une colonne n'en a pas : le navigateur répartit.
function getColumnWidths(table: DocumentNode): number[] | null {
  const widths = (table.content?.[0]?.content ?? []).flatMap((cell) => {
    const width = cell.attrs?.colwidth;

    return Array.isArray(width) ? (width as unknown[]) : [null];
  });

  return widths.length > 0 &&
    widths.every((width): width is number => typeof width === 'number')
    ? widths
    : null;
}

function DocumentTable({ node }: { node: DocumentNode }) {
  const widths = getColumnWidths(node);

  return (
    // Un tableau large défile dans son cadre, pas la page.
    <div className="document-table">
      <table
        style={
          widths
            ? {
                tableLayout: 'fixed',
                width: widths.reduce((sum, width) => sum + width, 0),
              }
            : undefined
        }
      >
        {widths ? (
          <colgroup>
            {widths.map((width, index) => (
              <col key={index} style={{ width }} />
            ))}
          </colgroup>
        ) : null}
        <tbody>
          <Nodes nodes={node.content} />
        </tbody>
      </table>
    </div>
  );
}

function NodeView({ node }: { node: DocumentNode }): ReactNode {
  const children = <Nodes nodes={node.content} />;

  switch (node.type) {
    case 'text':
      return (node.marks ?? []).reduce<ReactNode>(
        (content, mark) => applyMark(mark, content),
        node.text,
      );
    case 'paragraph':
      return (
        <p style={getAlignment(node)}>
          {node.content?.length ? children : <br />}
        </p>
      );
    case 'heading': {
      // Le titre du document est le `h1` de la page : ceux du texte commencent
      // à `h2`, avec le même aspect que dans l'éditeur (`data-level`).
      const level = getNumber(node.attrs?.level) ?? 1;
      const Heading = level === 1 ? 'h2' : level === 2 ? 'h3' : 'h4';

      return (
        <Heading data-level={level} style={getAlignment(node)}>
          {children}
        </Heading>
      );
    }
    case 'bulletList':
      return <ul>{children}</ul>;
    case 'orderedList':
      return <ol start={getNumber(node.attrs?.start)}>{children}</ol>;
    case 'listItem':
      return <li>{children}</li>;
    case 'blockquote':
      return <blockquote>{children}</blockquote>;
    case 'horizontalRule':
      return <hr />;
    case 'hardBreak':
      return <br />;
    // Ne concerne que le PDF : une simple ligne à la lecture.
    case 'pageBreak':
      return <hr />;
    case 'table':
      return <DocumentTable node={node} />;
    case 'tableRow':
      return <tr>{children}</tr>;
    case 'tableHeader':
    case 'tableCell': {
      const Cell = node.type === 'tableHeader' ? 'th' : 'td';

      return (
        <Cell
          colSpan={getNumber(node.attrs?.colspan)}
          rowSpan={getNumber(node.attrs?.rowspan)}
        >
          {children}
        </Cell>
      );
    }
    default:
      return children;
  }
}

function Nodes({ nodes }: { nodes: DocumentNode[] | undefined }) {
  return (nodes ?? []).map((node, index) => (
    <NodeView key={index} node={node} />
  ));
}

// Texte d'un document, à la lecture. Écrit avec des éléments React, sans HTML
// injecté ni éditeur : la page de lecture ne charge pas l'éditeur (lourd), que
// la plupart des membres n'ouvrent jamais. La feuille reste claire en mode
// sombre (`theme-light`) : les couleurs choisies ou collées dans le texte y
// seraient illisibles.
export function DocumentContentView({ content }: { content: DocumentNode }) {
  return (
    <div className="theme-light document-content rounded-2xl border bg-card px-4 py-6 sm:px-10 sm:py-10">
      <Nodes nodes={content.content} />
    </div>
  );
}
