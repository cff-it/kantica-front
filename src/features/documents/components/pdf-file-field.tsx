import { FileUp } from 'lucide-react';
import { useId, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { getFileSizeLabel } from '@/lib/file-size';

type PdfFileFieldProps = {
  file: File | null;
  error?: string;
  onChange: (file: File) => void;
};

// Choix du PDF à importer : bouton, puis nom et taille du fichier choisi.
export function PdfFileField({ file, error, onChange }: PdfFileFieldProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <p id={`${id}-label`} className="text-base font-semibold">
        Fichier PDF
        <span aria-hidden className="text-destructive">
          {' *'}
        </span>
      </p>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          // Le même fichier pourra être choisi de nouveau.
          event.target.value = '';

          if (chosen) {
            onChange(chosen);
          }
        }}
      />
      <Button
        type="button"
        variant="outline"
        aria-describedby={`${id}-label ${id}-hint${error ? ` ${id}-error` : ''}`}
        onClick={() => inputRef.current?.click()}
        className="h-auto min-h-12 w-full justify-start gap-2 rounded-xl border-dashed px-4 py-2 text-left text-base font-semibold whitespace-normal text-link hover:text-link"
      >
        <FileUp aria-hidden className="size-5 shrink-0" />
        <span className="wrap-anywhere">
          {file
            ? `${file.name} (${getFileSizeLabel(file.size)})`
            : 'Choisir un PDF'}
        </span>
      </Button>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        10 Mo au plus. Le PDF est consultable tel quel ; vous pourrez en créer
        une version modifiable.
      </p>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
