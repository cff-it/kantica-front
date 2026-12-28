import { FileUp, Plus, Tags } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { RightGuard } from '@/components/common/right-guard';
import { Button } from '@/components/ui/button';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { getDocumentEditPath, getDocumentPath } from '@/lib/paths';

import { CategoriesDialog } from './categories-dialog';
import {
  DocumentFormDialog,
  type DocumentFormMode,
} from './document-form-dialog';

const BUTTON_CLASS = 'h-11 gap-2 rounded-xl px-3 text-base font-semibold lg:px-4';

// En-tête de la documentation. Avec le droit « gérer la documentation » :
// « Catégories », « Importer un PDF » et « Nouveau document », qui ouvre
// l'éditeur une fois ses informations remplies.
export function DocumentsHeader() {
  const navigate = useNavigate();
  const focus = useReturnFocus();
  const [mode, setMode] = useState<DocumentFormMode>('write');
  const [formOpen, setFormOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const openForm = (next: DocumentFormMode, opener: HTMLElement) => {
    focus.remember(opener);
    setMode(next);
    setFormOpen(true);
  };

  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <h1 className="-mt-2 text-4xl leading-tight">Documentation</h1>
        <p className="text-muted-foreground">
          Statuts, règlement, codes de conduite et informations pratiques de la
          chorale.
        </p>
      </div>
      <RightGuard rights={['manage_documents']}>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={(event) => {
              focus.remember(event.currentTarget);
              setCategoriesOpen(true);
            }}
            className={`${BUTTON_CLASS} text-link hover:text-link`}
          >
            <Tags aria-hidden className="size-5" />
            <span className="max-sm:sr-only">Catégories</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={(event) => openForm('import', event.currentTarget)}
            className={`${BUTTON_CLASS} text-link hover:text-link`}
          >
            <FileUp aria-hidden className="size-5" />
            <span className="max-sm:sr-only">Importer un PDF</span>
          </Button>
          <Button
            type="button"
            onClick={(event) => openForm('write', event.currentTarget)}
            className={BUTTON_CLASS}
          >
            <Plus aria-hidden className="size-5" />
            Nouveau document
          </Button>
        </div>
        <DocumentFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          mode={mode}
          onSaved={(document) =>
            void navigate(
              document.kind === 'written'
                ? getDocumentEditPath(document.uuid)
                : getDocumentPath(document.uuid),
            )
          }
          onCloseAutoFocus={focus.onCloseAutoFocus}
        />
        <CategoriesDialog
          open={categoriesOpen}
          onOpenChange={setCategoriesOpen}
          onCloseAutoFocus={focus.onCloseAutoFocus}
        />
      </RightGuard>
    </header>
  );
}
