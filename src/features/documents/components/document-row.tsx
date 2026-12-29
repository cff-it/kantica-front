import { ChevronRight, FileText, FileType2 } from 'lucide-react';
import { Link } from 'react-router';

import { formatChoirDay } from '@/lib/choir-time';
import { getFileSizeLabel } from '@/lib/file-size';
import { getDocumentPath } from '@/lib/paths';
import { formatShortDate } from '@/lib/utils';

import type { ChoirDocument } from '../types';
import { DraftBadge } from './draft-badge';

type DocumentRowProps = {
  document: ChoirDocument;
  // Page quittée, à laquelle le retour du document ramène.
  from: string;
  // Fiche d'un événement : son nom n'est pas répété.
  hideEvent?: boolean;
};

// Une ligne de la documentation : titre, événement, description et date de mise
// à jour. Toute la ligne ouvre le document.
export function DocumentRow({ document, from, hideEvent }: DocumentRowProps) {
  const Icon = document.file ? FileType2 : FileText;

  return (
    <li>
      <Link
        to={getDocumentPath(document.uuid)}
        state={{ from }}
        className="flex min-h-16 items-center gap-4 px-4 py-4 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset lg:px-6"
      >
        <Icon aria-hidden className="size-6 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 space-y-0.5">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-lg font-semibold wrap-anywhere">
              {document.title}
            </span>
            {document.published_at ? null : <DraftBadge />}
          </span>
          {document.event && !hideEvent ? (
            <span className="block wrap-anywhere">
              {`${document.event.name} · ${formatChoirDay(document.event.date_start, true)}`}
            </span>
          ) : null}
          {document.description ? (
            <span className="line-clamp-2 text-muted-foreground wrap-anywhere">
              {document.description}
            </span>
          ) : null}
          <span className="block text-sm text-muted-foreground">
            {document.file
              ? `PDF, ${getFileSizeLabel(document.file.size)} · `
              : ''}
            {`Mis à jour le ${formatShortDate(document.updated_at)}`}
          </span>
        </span>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground"
        />
      </Link>
    </li>
  );
}
