import { CalendarDays, ChevronLeft, Download, ExternalLink } from 'lucide-react';
import { Link } from 'react-router';

import { ActionButton } from '@/components/common/action-button';
import { formatChoirDay } from '@/lib/choir-time';
import { getFileSizeLabel } from '@/lib/file-size';
import { getEventPath, paths } from '@/lib/paths';
import { cn, formatDate } from '@/lib/utils';

import { useDownloadDocumentPdf } from '../hooks/use-document-mutations';
import type { DocumentDetail } from '../types';
import { isSafeFileUrl } from '../utils';
import { DocumentActions } from './document-actions';
import { DocumentContentView } from './document-content-view';
import { DraftBadge } from './draft-badge';

const MAIN_BUTTON_CLASS = 'h-12 w-full gap-2 px-5 sm:w-fit';

// PDF importé : il s'ouvre dans un nouvel onglet, avec le lecteur de l'appareil
// (page, zoom, impression).
function ImportedFile({ document }: { document: DocumentDetail }) {
  const { file } = document;

  if (!file || !isSafeFileUrl(file.url)) {
    return (
      <p role="alert" className="text-destructive">
        Le PDF de ce document est introuvable.
      </p>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border bg-card p-4 text-card-foreground lg:p-6">
      <p className="wrap-anywhere">
        <span className="font-semibold">{file.name}</span>
        <span className="text-muted-foreground">
          {` · ${getFileSizeLabel(file.size)}`}
        </span>
      </p>
      <ActionButton asChild className={MAIN_BUTTON_CLASS}>
        <a href={file.url} target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden className="size-5" />
          Ouvrir le PDF
          <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
        </a>
      </ActionButton>
    </div>
  );
}

function WrittenContent({ document }: { document: DocumentDetail }) {
  const download = useDownloadDocumentPdf();

  if (!document.content) {
    return (
      <p className="rounded-2xl border border-dashed px-4 py-12 text-center text-muted-foreground">
        Ce document est encore vide.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <ActionButton
        type="button"
        variant="outline"
        loading={download.isPending}
        onClick={() => download.mutate(document.uuid)}
        className={MAIN_BUTTON_CLASS}
      >
        {download.isPending ? null : (
          <Download aria-hidden className="size-5" />
        )}
        Télécharger le PDF
      </ActionButton>
      <DocumentContentView content={document.content} />
    </div>
  );
}

type DocumentDetailViewProps = {
  document: DocumentDetail;
  // Page quittée : la liste (filtrée) ou la fiche d'un événement.
  returnPath: string;
};

export function DocumentDetailView({
  document,
  returnPath,
}: DocumentDetailViewProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Link
          to={returnPath}
          className="-ml-2 inline-flex min-h-11 min-w-11 items-center gap-1 rounded-lg pr-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-6 lg:size-5" />
          <span className="max-lg:sr-only">
            {returnPath.startsWith(paths.events) ? 'Événement' : 'Documentation'}
          </span>
        </Link>
        <div className="space-y-2">
          <p className="flex flex-wrap items-center gap-3 text-muted-foreground">
            {document.category.name}
            {document.published_at ? null : <DraftBadge />}
          </p>
          <h1 className="text-4xl leading-tight wrap-anywhere">
            {document.title}
          </h1>
          {document.description ? (
            <p className="max-w-3xl wrap-anywhere">{document.description}</p>
          ) : null}
          {document.event ? (
            <Link
              to={getEventPath(document.event.uuid)}
              className="flex min-h-11 w-fit items-center gap-2 rounded-lg font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <CalendarDays aria-hidden className="size-5 shrink-0" />
              <span className="wrap-anywhere">
                {`${document.event.name} · ${formatChoirDay(document.event.date_start, true)}`}
              </span>
            </Link>
          ) : null}
          <p className="text-sm text-muted-foreground">
            {`Mis à jour le ${formatDate(document.updated_at)}`}
          </p>
        </div>
      </header>
      <div
        className={cn(
          'grid gap-6',
          document.can.update
            ? 'lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start'
            : 'lg:max-w-4xl',
        )}
      >
        <div className="min-w-0">
          {document.kind === 'imported' ? (
            <ImportedFile document={document} />
          ) : (
            <WrittenContent document={document} />
          )}
        </div>
        {document.can.update ? <DocumentActions document={document} /> : null}
      </div>
    </div>
  );
}
