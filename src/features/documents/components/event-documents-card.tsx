import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { getDocumentEditPath, getEventPath } from '@/lib/paths';
import { hasRight } from '@/lib/rights';

import { useEventDocuments } from '../hooks/use-documents';
import type { DocumentEvent } from '../types';
import { DocumentFormDialog } from './document-form-dialog';
import { DocumentRow } from './document-row';

// Bloc « Documents » de la fiche d'un événement : ses informations pratiques.
// Absent sans document, sauf pour qui gère la documentation (« Ajouter un
// document »). Un chargement en échec le dit sans bloquer la fiche.
export function EventDocumentsCard({ event }: { event: DocumentEvent }) {
  const titleId = useId();
  const navigate = useNavigate();
  const focus = useReturnFocus();
  const { data: user } = useCurrentUser();
  const canManage = hasRight(user, 'manage_documents');
  const documents = useEventDocuments(event.uuid);
  const [formOpen, setFormOpen] = useState(false);

  if (!canManage && !documents.isError && !documents.data?.length) {
    return null;
  }

  return (
    <section
      aria-labelledby={titleId}
      className="overflow-hidden rounded-2xl border bg-card text-card-foreground"
    >
      <h2 id={titleId} className="p-4 text-2xl lg:px-6 lg:pt-6">
        Documents
      </h2>
      {documents.data?.length ? (
        <ul className="divide-y border-t">
          {documents.data.map((document) => (
            <DocumentRow
              key={document.uuid}
              document={document}
              from={getEventPath(event.uuid)}
              hideEvent
            />
          ))}
        </ul>
      ) : null}
      {documents.isError && !documents.data ? (
        <p role="alert" className="px-4 pb-4 text-destructive lg:px-6">
          Impossible de charger les documents.
        </p>
      ) : null}
      {canManage ? (
        <div className="border-t p-4 lg:px-6">
          <Button
            type="button"
            variant="outline"
            onClick={(click) => {
              focus.remember(click.currentTarget);
              setFormOpen(true);
            }}
            className="h-11 gap-2 rounded-xl px-4 text-base font-semibold text-link hover:text-link"
          >
            <Plus aria-hidden className="size-5" />
            Ajouter un document
          </Button>
          <DocumentFormDialog
            open={formOpen}
            onOpenChange={setFormOpen}
            mode="write"
            event={event}
            onSaved={(document) =>
              void navigate(getDocumentEditPath(document.uuid))
            }
            onCloseAutoFocus={focus.onCloseAutoFocus}
          />
        </div>
      ) : null}
    </section>
  );
}
