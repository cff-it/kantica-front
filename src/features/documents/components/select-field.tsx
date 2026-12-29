import { useId, type ComponentProps } from 'react';

import { FieldLabel } from '@/components/common/field-label';

type SelectFieldProps = ComponentProps<'select'> & {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
};

// Liste déroulante native au gabarit des champs (48 px, texte de 16 px).
export function SelectField({
  label,
  error,
  hint,
  optional,
  required,
  children,
  ...props
}: SelectFieldProps) {
  const id = useId();
  const describedBy =
    [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="space-y-2">
      <FieldLabel htmlFor={id} required={required} optional={optional}>
        {label}
      </FieldLabel>
      <select
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="h-12 w-full min-w-0 cursor-pointer rounded-xl border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive dark:bg-input/30 dark:scheme-dark"
        {...props}
      >
        {children}
      </select>
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
