import { EditorContent, useEditor } from '@tiptap/react';
import { ChevronLeft, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { UnsavedChangesDialog } from '@/components/common/unsaved-changes-dialog';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';
import { getDocumentPath } from '@/lib/paths';

import { getDocument } from '../api/get-document';
import { toEditorContent, toSavedContent } from '../editor-content';
import { DOCUMENT_EXTENSIONS } from '../editor-extensions';
import { getDocumentErrorMessage, isConflictError } from '../errors';
import { useUpdateDocumentContent } from '../hooks/use-document-mutations';
import { cleanPastedHtml } from '../paste-html';
import type { DocumentDetail, DocumentNode } from '../types';
import { ConflictDialog } from './conflict-dialog';
import { EditorToolbar } from './editor-toolbar';

type DocumentEditorProps = {
  document: DocumentDetail;
  // Remonte l'éditeur sur la dernière version enregistrée.
  onReload: () => void;
};

// Éditeur d'un document rédigé. L'enregistrement est volontaire (« Enregistrer »
// ou Ctrl+S) : le texte d'un document publié est aussitôt lu par les membres.
// L'éditeur garde la version lue à son ouverture : si le document change
// ailleurs, l'enregistrement est refusé et `ConflictDialog` laisse choisir.
export function DocumentEditor({ document, onReload }: DocumentEditorProps) {
  const navigate = useNavigate();
  const save = useUpdateDocumentContent();
  const [version, setVersion] = useState(document.version);
  const [dirty, setDirty] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [resolving, setResolving] = useState(false);
  const { blocker, leaveWithoutConfirmation } = useUnsavedChangesGuard(dirty);

  const editor = useEditor({
    extensions: DOCUMENT_EXTENSIONS,
    content: toEditorContent(document.content),
    editorProps: {
      attributes: {
        class: 'document-content min-h-[60dvh] px-4 py-6 outline-none sm:px-10 sm:py-10',
        'aria-label': `Texte du document « ${document.title} »`,
        'aria-multiline': 'true',
        role: 'textbox',
      },
      transformPastedHTML: cleanPastedHtml,
    },
    onUpdate: () => setDirty(true),
  });

  const saveContent = (savedVersion: number, onSaved?: () => void) => {
    if (!editor || save.isPending) {
      return;
    }

    const sent = editor.state.doc;

    save.mutate(
      {
        uuid: document.uuid,
        content: toSavedContent(editor.getJSON() as DocumentNode),
        version: savedVersion,
      },
      {
        onSuccess: (saved) => {
          setVersion(saved.version);
          setConflict(false);
          // Ce qui a été tapé pendant l'envoi reste à enregistrer.
          const upToDate = editor.state.doc.eq(sent);
          setDirty(!upToDate);
          toast.success('Document enregistré.');

          if (upToDate) {
            onSaved?.();
          }
        },
        onError: (error) => {
          if (isConflictError(error)) {
            setConflict(true);

            return;
          }

          toast.error(
            getDocumentErrorMessage(
              error,
              'Impossible d\'enregistrer le document. Votre texte est toujours là : réessayez.',
            ),
          );
        },
      },
    );
  };

  // « Remplacer par mon texte » : la version à remplacer est relue, puis le
  // texte de l'écran est enregistré par-dessus.
  const overwrite = async () => {
    setResolving(true);

    try {
      const latest = await getDocument(document.uuid);
      saveContent(latest.version);
    } catch (error) {
      toast.error(
        getDocumentErrorMessage(
          error,
          'Impossible d\'enregistrer le document. Réessayez.',
        ),
      );
    } finally {
      setResolving(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();

        if (dirty && !conflict) {
          saveContent(version);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const path = getDocumentPath(document.uuid);

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-20 -mx-4 border-b bg-card max-lg:-mt-6 lg:mx-0 lg:-mt-10 lg:rounded-b-2xl lg:border-x">
        <div className="flex items-center gap-2 px-2 py-2 lg:px-4">
          <Link
            to={path}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ChevronLeft aria-hidden className="size-6" />
            <span className="sr-only">Retour au document</span>
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl leading-tight">{document.title}</h1>
            <p role="status" className="truncate text-sm text-muted-foreground">
              {dirty
                ? 'Modifications non enregistrées'
                : document.published_at
                  ? 'Publié et enregistré'
                  : 'Brouillon enregistré'}
            </p>
          </div>
          <ActionButton
            type="button"
            loading={save.isPending}
            disabled={!dirty}
            onClick={() => saveContent(version)}
            className="h-11 w-auto shrink-0 gap-2 px-4"
          >
            {save.isPending ? null : <Save aria-hidden className="size-5" />}
            <span className="max-sm:sr-only">Enregistrer</span>
          </ActionButton>
        </div>
        {editor ? (
          <div className="border-t">
            <EditorToolbar editor={editor} />
          </div>
        ) : null}
      </div>

      <div className="theme-light mx-auto max-w-4xl rounded-2xl border bg-card">
        <EditorContent editor={editor} />
      </div>

      <div className="mx-auto flex max-w-4xl justify-end">
        <ActionButton
          type="button"
          variant="outline"
          loading={save.isPending}
          onClick={() => {
            const leave = () =>
              leaveWithoutConfirmation(() => void navigate(path));

            if (dirty) {
              saveContent(version, leave);
            } else {
              leave();
            }
          }}
          className="h-12 px-5 sm:w-auto"
        >
          {dirty ? 'Enregistrer et voir le document' : 'Voir le document'}
        </ActionButton>
      </div>

      <UnsavedChangesDialog blocker={blocker} />
      <ConflictDialog
        open={conflict}
        pending={resolving || save.isPending}
        onClose={() => setConflict(false)}
        onReload={onReload}
        onOverwrite={() => void overwrite()}
      />
    </div>
  );
}
