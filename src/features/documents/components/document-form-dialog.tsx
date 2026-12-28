import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FormEvent } from 'react';
import {
  Controller,
  useForm,
  useWatch,
  type UseFormSetError,
} from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { FormTextarea } from '@/components/common/form-textarea';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { applyServerErrors } from '@/lib/form-errors';

import { getDocumentErrorMessage, isConflictError } from '../errors';
import { useDocumentCategories } from '../hooks/use-document-categories';
import {
  useCreateDocument,
  useUpdateDocumentInfo,
} from '../hooks/use-document-mutations';
import { documentFormSchema, type DocumentFormInput } from '../schemas';
import type {
  ChoirDocument,
  DocumentCategory,
  DocumentDetail,
  DocumentEvent,
} from '../types';
import {
  getDocumentFormDefaults,
  getPdfFileRefusal,
  getTitleFromFileName,
  toDocumentInfo,
} from '../utils';
import { DocumentMessage } from './document-message';
import { EventSelect } from './event-select';
import { PdfFileField } from './pdf-file-field';
import { SelectField } from './select-field';

// `write` : nouveau document à rédiger ; `import` : nouveau document, PDF ;
// `edit` : informations d'un document existant.
export type DocumentFormMode = 'write' | 'import' | 'edit';

const TEXTS: Record<
  DocumentFormMode,
  { title: string; description: string; submit: string }
> = {
  write: {
    title: 'Nouveau document',
    description: 'Il reste en brouillon, invisible des membres, jusqu\'à sa publication.',
    submit: 'Commencer à écrire',
  },
  import: {
    title: 'Importer un PDF',
    description: 'Il reste en brouillon, invisible des membres, jusqu\'à sa publication.',
    submit: 'Importer',
  },
  edit: {
    title: 'Informations du document',
    description: 'Titre, description et classement du document.',
    submit: 'Enregistrer',
  },
};

type DocumentFormProps = {
  mode: DocumentFormMode;
  categories: DocumentCategory[];
  document?: ChoirDocument;
  event?: DocumentEvent;
  create: ReturnType<typeof useCreateDocument>;
  update: ReturnType<typeof useUpdateDocumentInfo>;
  onSaved?: (document: DocumentDetail) => void;
  onClose: () => void;
};

function DocumentForm({
  mode,
  categories,
  document,
  event,
  create,
  update,
  onSaved,
  onClose,
}: DocumentFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  // Version lue à l'ouverture : un rechargement en cours de saisie ne doit pas
  // faire passer pour à jour des valeurs qui ne le sont plus.
  const [version] = useState(document?.version ?? 0);
  const form = useForm<DocumentFormInput>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: getDocumentFormDefaults(document, categories, event),
  });
  const { errors } = form.formState;
  const categoryId = useWatch({
    control: form.control,
    name: 'document_category_id',
  });
  const isEventCategory = categories.some(
    ({ id, code }) => String(id) === categoryId && code === 'event',
  );
  const pending = create.isPending || update.isPending;

  const chooseFile = (chosen: File) => {
    const refusal = getPdfFileRefusal(chosen);
    setFileError(refusal ?? '');

    if (refusal) {
      return;
    }

    setFile(chosen);

    if (form.getValues('title').trim() === '') {
      form.setValue('title', getTitleFromFileName(chosen.name), {
        shouldDirty: true,
        shouldValidate: form.formState.isSubmitted,
      });
    }
  };

  // Le PDF n'est pas un champ du formulaire : son erreur va sous son bouton.
  const setServerError: UseFormSetError<DocumentFormInput> = (
    name,
    error,
    options,
  ) => {
    const field: string = name;

    if (field === 'file') {
      setFileError(error.message ?? '');
    } else {
      form.setError(name, error, options);
    }
  };

  const callbacks = {
    onSuccess: (saved: DocumentDetail) => {
      if (mode !== 'write') {
        toast.success(
          mode === 'edit' ? 'Document modifié.' : 'PDF importé, en brouillon.',
        );
      }

      onClose();
      onSaved?.(saved);
    },
    // 422 : sous le champ ; celle du fichier, sous son bouton. Un conflit (409)
    // ferme la fenêtre : la page relit le document.
    onError: (error: Error) => {
      if (applyServerErrors(error, setServerError)) {
        return;
      }

      toast.error(
        getDocumentErrorMessage(
          error,
          'Impossible d\'enregistrer le document. Réessayez.',
        ),
      );

      if (isConflictError(error)) {
        onClose();
      }
    },
  };

  const onSubmit = (submitted: FormEvent<HTMLFormElement>) => {
    submitted.stopPropagation();
    const missingFile = mode === 'import' && !file;

    if (missingFile) {
      setFileError((current) => current || 'Choisissez le PDF à importer.');
    }

    void form.handleSubmit((values) => {
      if (missingFile) {
        return;
      }

      const info = toDocumentInfo(values, categories);

      if (document) {
        update.mutate({ uuid: document.uuid, info, version }, callbacks);
      } else {
        create.mutate({ info, file: file ?? undefined }, callbacks);
      }
    })(submitted);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      {mode === 'import' ? (
        <PdfFileField file={file} error={fileError} onChange={chooseFile} />
      ) : null}
      <FormField
        label="Titre"
        required
        autoComplete="off"
        maxLength={150}
        placeholder="Ex. Règlement intérieur"
        error={errors.title?.message}
        {...form.register('title')}
      />
      <SelectField
        label="Catégorie"
        required
        error={errors.document_category_id?.message}
        {...form.register('document_category_id')}
      >
        <option value="">Choisir une catégorie</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </SelectField>
      {isEventCategory ? (
        <Controller
          control={form.control}
          name="event_uuid"
          render={({ field }) => (
            <EventSelect
              current={document?.event ?? event}
              error={errors.event_uuid?.message}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      ) : null}
      <FormTextarea
        label="Description"
        optional
        maxLength={500}
        hint={
          <p className="text-sm text-muted-foreground">
            Une phrase, affichée sous le titre dans la liste.
          </p>
        }
        error={errors.description?.message}
        {...form.register('description')}
      />
      <DialogFooter className="gap-3 sm:items-center">
        <DialogClose asChild>
          <ActionButton
            type="button"
            variant="ghost"
            disabled={pending}
            className="text-muted-foreground sm:w-auto"
          >
            Annuler
          </ActionButton>
        </DialogClose>
        <ActionButton type="submit" loading={pending} className="sm:w-auto">
          {TEXTS[mode].submit}
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

type DocumentFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: DocumentFormMode;
  // Document modifié (`edit`).
  document?: ChoirDocument;
  // Événement depuis lequel le document est ajouté.
  event?: DocumentEvent;
  onSaved?: (document: DocumentDetail) => void;
  onCloseAutoFocus?: (event: Event) => void;
};

// Fenêtre d'ajout d'un document (à rédiger, ou PDF à importer) et de ses
// informations. Démontée à la fermeture ; pendant l'envoi, elle ne se ferme pas.
export function DocumentFormDialog({
  open,
  onOpenChange,
  mode,
  document,
  event,
  onSaved,
  onCloseAutoFocus,
}: DocumentFormDialogProps) {
  const categories = useDocumentCategories();
  const create = useCreateDocument();
  const update = useUpdateDocumentInfo();
  const pending = create.isPending || update.isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !pending) {
          onOpenChange(next);
        }
      }}
    >
      <SheetDialogContent
        closeDisabled={pending}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[92dvh] overflow-y-auto md:max-w-xl"
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            {TEXTS[mode].title}
          </DialogTitle>
          <DialogDescription className="text-base">
            {TEXTS[mode].description}
          </DialogDescription>
        </DialogHeader>
        {categories.data ? (
          <DocumentForm
            mode={mode}
            categories={categories.data}
            document={document}
            event={event}
            create={create}
            update={update}
            onSaved={onSaved}
            onClose={() => onOpenChange(false)}
          />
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
      </SheetDialogContent>
    </Dialog>
  );
}
