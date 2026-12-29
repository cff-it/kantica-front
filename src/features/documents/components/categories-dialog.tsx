import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { applyServerErrors, getValidationMessage } from '@/lib/form-errors';

import { useDocumentCategories } from '../hooks/use-document-categories';
import {
  useDeleteDocumentCategory,
  useSaveDocumentCategory,
} from '../hooks/use-document-category-mutations';
import {
  documentCategorySchema,
  type DocumentCategoryFormInput,
} from '../schemas';
import type { DocumentCategory } from '../types';
import { formatDocumentsCount } from '../utils';
import { ConfirmDialog } from './confirm-dialog';
import { DocumentMessage } from './document-message';

function getCategoryErrorMessage(error: unknown, fallback: string): string {
  if (isForbiddenError(error)) {
    return 'Vous n\'avez pas le droit de gérer la documentation.';
  }

  if (isNotFoundError(error)) {
    return 'Cette catégorie n\'existe plus.';
  }

  return getValidationMessage(error, 'category') ?? fallback;
}

type CategoryFormProps = {
  category?: DocumentCategory;
  save: ReturnType<typeof useSaveDocumentCategory>;
  onClose: () => void;
};

function CategoryForm({ category, save, onClose }: CategoryFormProps) {
  const form = useForm<DocumentCategoryFormInput>({
    resolver: zodResolver(documentCategorySchema),
    defaultValues: { name: category?.name ?? '' },
  });

  const onSubmit = form.handleSubmit(({ name }) =>
    save.mutate(
      { id: category?.id, name },
      {
        onSuccess: () => {
          toast.success(category ? 'Catégorie renommée.' : 'Catégorie ajoutée.');
          onClose();
        },
        onError: (error) => {
          if (!applyServerErrors(error, form.setError)) {
            toast.error(
              getCategoryErrorMessage(
                error,
                'Impossible d\'enregistrer la catégorie. Réessayez.',
              ),
            );
          }
        },
      },
    ),
  );

  return (
    <form
      noValidate
      onSubmit={(event) => void onSubmit(event)}
      className="flex flex-col gap-6"
    >
      <FormField
        label="Nom"
        required
        autoFocus
        autoComplete="off"
        maxLength={50}
        placeholder="Ex. Administration"
        error={form.formState.errors.name?.message}
        {...form.register('name')}
      />
      <DialogFooter className="gap-3 sm:items-center">
        <ActionButton
          type="button"
          variant="ghost"
          disabled={save.isPending}
          onClick={onClose}
          className="text-muted-foreground sm:w-auto"
        >
          Annuler
        </ActionButton>
        <ActionButton
          type="submit"
          loading={save.isPending}
          className="sm:w-auto"
        >
          {category ? 'Enregistrer' : 'Ajouter'}
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

const ICON_BUTTON_CLASS = 'size-11 shrink-0 rounded-xl';

type CategoriesDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
};

// Fenêtre « Catégories » de la documentation (droit « gérer la
// documentation ») : la liste, puis dans la même fenêtre le formulaire d'ajout
// ou de renommage. Une catégorie ne se supprime que vide ; « Événementiel »,
// jamais (ses documents sont liés aux événements).
export function CategoriesDialog({
  open,
  onOpenChange,
  onCloseAutoFocus,
}: CategoriesDialogProps) {
  const categories = useDocumentCategories();
  const save = useSaveDocumentCategory();
  const remove = useDeleteDocumentCategory();
  const addRef = useRef<HTMLButtonElement>(null);
  const deleteFocus = useReturnFocus(addRef);
  // `null` : la liste ; `new` : ajout ; sinon la catégorie renommée.
  const [edited, setEdited] = useState<DocumentCategory | 'new' | null>(null);
  const [deleted, setDeleted] = useState<DocumentCategory | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const confirmDelete = () => {
    if (!deleted) {
      return;
    }

    remove.mutate(deleted.id, {
      onSuccess: () => {
        toast.success('Catégorie supprimée.');
        setDeleteOpen(false);
      },
      onError: (error) => {
        toast.error(
          getCategoryErrorMessage(
            error,
            'Impossible de supprimer la catégorie. Réessayez.',
          ),
        );
        setDeleteOpen(false);
      },
    });
  };

  const title =
    edited === null
      ? 'Catégories'
      : edited === 'new'
        ? 'Nouvelle catégorie'
        : 'Renommer la catégorie';

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !save.isPending) {
          setEdited(null);
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={save.isPending}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[92dvh] overflow-y-auto"
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          {edited === null ? null : (
            <Button
              type="button"
              variant="ghost"
              disabled={save.isPending}
              onClick={() => setEdited(null)}
              className="-ml-3 h-11 w-fit gap-1 rounded-lg px-2 text-base font-semibold text-link hover:text-link"
            >
              <ChevronLeft aria-hidden className="size-5" />
              Catégories
            </Button>
          )}
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            {title}
          </DialogTitle>
          <DialogDescription className="text-base">
            {edited === null
              ? 'Elles classent les documents. Une catégorie se supprime quand elle est vide.'
              : 'Son nom s\'affiche dans la liste et les filtres de la documentation.'}
          </DialogDescription>
        </DialogHeader>
        {edited !== null ? (
          <CategoryForm
            category={edited === 'new' ? undefined : edited}
            save={save}
            onClose={() => setEdited(null)}
          />
        ) : categories.data ? (
          <div className="flex flex-col gap-4">
            <ul className="divide-y rounded-2xl border">
              {categories.data.map((category) => {
                const count = category.documents_count ?? 0;

                return (
                  <li
                    key={category.id}
                    className="flex items-center gap-2 py-2 pr-2 pl-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold wrap-anywhere">
                        {category.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {count === 0
                          ? 'Aucun document'
                          : formatDocumentsCount(count)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Renommer ${category.name}`}
                      onClick={() => setEdited(category)}
                      className={ICON_BUTTON_CLASS}
                    >
                      <Pencil aria-hidden className="size-5" />
                    </Button>
                    {category.code === null && count === 0 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        aria-label={`Supprimer ${category.name}`}
                        onClick={(event) => {
                          deleteFocus.remember(event.currentTarget);
                          setDeleted(category);
                          setDeleteOpen(true);
                        }}
                        className={`${ICON_BUTTON_CLASS} text-destructive hover:text-destructive`}
                      >
                        <Trash2 aria-hidden className="size-5" />
                      </Button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <Button
              ref={addRef}
              type="button"
              variant="outline"
              onClick={() => setEdited('new')}
              className="h-12 gap-2 rounded-xl border-dashed text-base font-semibold text-link hover:text-link"
            >
              <Plus aria-hidden className="size-5" />
              Ajouter une catégorie
            </Button>
          </div>
        ) : categories.isError ? (
          <DocumentMessage
            kind="error"
            onRetry={() => void categories.refetch()}
          >
            Impossible de charger les catégories.
          </DocumentMessage>
        ) : (
          <DocumentMessage kind="loading">
            Chargement des catégories…
          </DocumentMessage>
        )}
        <ConfirmDialog
          open={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          title={`Supprimer « ${deleted?.name ?? ''} » ?`}
          description="Cette catégorie est vide : aucun document n'est touché."
          confirmLabel="Supprimer"
          pending={remove.isPending}
          onConfirm={confirmDelete}
          onCloseAutoFocus={deleteFocus.onCloseAutoFocus}
        />
      </SheetDialogContent>
    </Dialog>
  );
}
