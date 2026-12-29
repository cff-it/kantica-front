import {
  Eye,
  EyeOff,
  FilePen,
  FileUp,
  Info,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { getDocumentEditPath, paths } from '@/lib/paths';

import {
  useConvertDocument,
  useDeleteDocument,
  useReplaceDocumentFile,
  useSetDocumentPublication,
} from '../hooks/use-document-mutations';
import type { DocumentDetail } from '../types';
import { getPdfFileRefusal } from '../utils';
import { ConfirmDialog } from './confirm-dialog';
import { DocumentFormDialog } from './document-form-dialog';

const BUTTON_CLASS =
  'h-auto min-h-12 w-full justify-start gap-3 rounded-xl px-4 py-2 text-left text-base font-semibold whitespace-normal aria-disabled:opacity-50';

// Actions d'un document pour qui gère la documentation : publier ou repasser en
// brouillon, modifier le texte (ou, pour un PDF importé, en créer une version
// modifiable et remplacer le fichier), ses informations, supprimer. Une seule à
// la fois ; pendant un envoi, elles sont `aria-disabled` : désactivées, elles
// perdraient le focus.
export function DocumentActions({ document }: { document: DocumentDetail }) {
  const titleId = useId();
  const navigate = useNavigate();
  const focus = useReturnFocus();
  const fileRef = useRef<HTMLInputElement>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const publication = useSetDocumentPublication();
  const replace = useReplaceDocumentFile();
  const convert = useConvertDocument();
  const remove = useDeleteDocument();
  const published = document.published_at !== null;
  const busy =
    publication.isPending ||
    replace.isPending ||
    convert.isPending ||
    remove.isPending;

  const run = (action: () => void) => () => {
    if (!busy) {
      action();
    }
  };

  const replaceFile = (file: File) => {
    const refusal = getPdfFileRefusal(file);

    if (refusal) {
      toast.error(refusal);
    } else {
      replace.mutate({
        uuid: document.uuid,
        version: document.version,
        file,
      });
    }
  };

  return (
    <section
      aria-labelledby={titleId}
      className="space-y-3 rounded-2xl border bg-card p-4 text-card-foreground lg:p-6"
    >
      <h2 id={titleId} className="text-2xl">
        Gérer le document
      </h2>
      <p className="text-base text-muted-foreground">
        {published
          ? 'Publié : tous les membres le voient.'
          : 'Brouillon : les membres ne le voient pas.'}
      </p>
      <Button
        type="button"
        variant={published ? 'outline' : 'default'}
        aria-disabled={busy}
        aria-busy={publication.isPending || undefined}
        onClick={run(() =>
          publication.mutate({
            uuid: document.uuid,
            version: document.version,
            published: !published,
          }),
        )}
        className={BUTTON_CLASS}
      >
        {published ? (
          <EyeOff aria-hidden className="size-5" />
        ) : (
          <Eye aria-hidden className="size-5" />
        )}
        {published ? 'Repasser en brouillon' : 'Publier'}
      </Button>
      {document.kind === 'written' ? (
        <Button asChild variant="outline" className={BUTTON_CLASS}>
          <Link to={getDocumentEditPath(document.uuid)}>
            <Pencil aria-hidden className="size-5" />
            Modifier le texte
          </Link>
        </Button>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            aria-disabled={busy}
            aria-busy={convert.isPending || undefined}
            onClick={run(() =>
              convert.mutate(document.uuid, {
                onSuccess: (created) =>
                  void navigate(getDocumentEditPath(created.uuid)),
              }),
            )}
            className={BUTTON_CLASS}
          >
            <FilePen aria-hidden className="size-5" />
            {convert.isPending
              ? 'Reprise du texte…'
              : 'Créer une version modifiable'}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Le même fichier pourra être choisi de nouveau.
              event.target.value = '';

              if (file) {
                replaceFile(file);
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            aria-disabled={busy}
            aria-busy={replace.isPending || undefined}
            onClick={() => {
              if (!busy) {
                fileRef.current?.click();
              }
            }}
            className={BUTTON_CLASS}
          >
            <FileUp aria-hidden className="size-5" />
            {replace.isPending ? 'Envoi du PDF…' : 'Remplacer le PDF'}
          </Button>
        </>
      )}
      <Button
        type="button"
        variant="outline"
        aria-disabled={busy}
        onClick={(event) => {
          if (!busy) {
            focus.remember(event.currentTarget);
            setInfoOpen(true);
          }
        }}
        className={BUTTON_CLASS}
      >
        <Info aria-hidden className="size-5" />
        Titre et classement
      </Button>
      <Button
        type="button"
        variant="outline"
        aria-disabled={busy}
        onClick={(event) => {
          if (!busy) {
            focus.remember(event.currentTarget);
            setDeleteOpen(true);
          }
        }}
        className={`${BUTTON_CLASS} text-destructive hover:text-destructive`}
      >
        <Trash2 aria-hidden className="size-5" />
        Supprimer
      </Button>

      <DocumentFormDialog
        open={infoOpen}
        onOpenChange={setInfoOpen}
        mode="edit"
        document={document}
        onCloseAutoFocus={focus.onCloseAutoFocus}
      />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={`Supprimer « ${document.title} » ?`}
        description={
          document.file
            ? 'Le document et son PDF sont supprimés définitivement.'
            : 'Le document et son texte sont supprimés définitivement.'
        }
        confirmLabel="Supprimer"
        pending={remove.isPending}
        onConfirm={() =>
          remove.mutate(document.uuid, {
            onSuccess: () => void navigate(paths.documents, { replace: true }),
            onError: () => setDeleteOpen(false),
          })
        }
        onCloseAutoFocus={focus.onCloseAutoFocus}
      />
    </section>
  );
}
