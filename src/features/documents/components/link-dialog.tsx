import type { Editor } from '@tiptap/react';
import { useState, type FormEvent } from 'react';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { toLinkHref } from '../utils';

type LinkFormProps = {
  editor: Editor;
  onClose: () => void;
};

function LinkForm({ editor, onClose }: LinkFormProps) {
  const [current] = useState(
    () => (editor.getAttributes('link').href as string | undefined) ?? '',
  );
  const [value, setValue] = useState(current);
  const [error, setError] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const href = toLinkHref(value);

    if (!href) {
      setError('Saisissez une adresse web, mail ou « tel: ».');

      return;
    }

    if (current === '' && editor.state.selection.empty) {
      // Rien de sélectionné : l'adresse devient le texte du lien.
      editor
        .chain()
        .insertContent({
          type: 'text',
          text: value.trim(),
          marks: [{ type: 'link', attrs: { href } }],
        })
        .run();
    } else {
      editor.chain().extendMarkRange('link').setLink({ href }).run();
    }

    onClose();
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormField
        label="Adresse"
        required
        autoComplete="off"
        inputMode="url"
        placeholder="Ex. https://exemple.org"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={error}
      />
      <DialogFooter className="gap-3 sm:items-center">
        {current ? (
          <ActionButton
            type="button"
            variant="ghost"
            onClick={() => {
              editor.chain().extendMarkRange('link').unsetLink().run();
              onClose();
            }}
            className="text-destructive hover:text-destructive sm:w-auto"
          >
            Retirer le lien
          </ActionButton>
        ) : (
          <ActionButton
            type="button"
            variant="ghost"
            onClick={onClose}
            className="text-muted-foreground sm:w-auto"
          >
            Annuler
          </ActionButton>
        )}
        <ActionButton type="submit" className="sm:w-auto">
          {current ? 'Modifier' : 'Ajouter le lien'}
        </ActionButton>
      </DialogFooter>
    </form>
  );
}

type LinkDialogProps = {
  editor: Editor;
  open: boolean;
  onClose: () => void;
};

// Fenêtre « Lien » de l'éditeur : adresse web, mail ou téléphone du texte
// sélectionné. À la fermeture, le curseur revient dans le texte.
export function LinkDialog({ editor, open, onClose }: LinkDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetDialogContent
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          editor.commands.focus();
        }}
      >
        <DialogHeader className="gap-2 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Lien
          </DialogTitle>
          <DialogDescription className="text-base">
            Il s&apos;ouvre depuis la page du document et depuis son PDF.
          </DialogDescription>
        </DialogHeader>
        <LinkForm editor={editor} onClose={onClose} />
      </SheetDialogContent>
    </Dialog>
  );
}
