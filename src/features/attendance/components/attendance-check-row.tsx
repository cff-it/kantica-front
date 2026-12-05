import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AttendanceCheckRowProps = {
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
  // Texte de la ligne : nom accessible de la case.
  children: ReactNode;
  // Après le texte (pastille du pupitre d'un membre).
  trailing?: ReactNode;
  // Invité d'une inscription, en retrait sous le membre qui l'invite
  // (KAN-121).
  indented?: boolean;
};

// Une ligne cochable de la saisie (membre ou externe) : toute la ligne est
// l'étiquette de la case, pour une zone tactile de 64 px (56 px dès `lg`,
// comme la maquette web). La case native reste dans le DOM (clavier, lecteurs
// d'écran) ; la case dessinée la remplace à l'écran. Ligne cochée : fond bleu
// très clair (`secondary`).
export function AttendanceCheckRow({
  checked,
  disabled,
  onChange,
  children,
  trailing,
  indented = false,
}: AttendanceCheckRowProps) {
  return (
    <label
      className={cn(
        'flex min-h-16 cursor-pointer items-center gap-4 px-4 py-3 lg:min-h-14',
        'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
        'has-[:focus-visible]:ring-inset',
        indented && 'pl-12 lg:pl-14',
        checked && 'bg-secondary',
        disabled && 'cursor-default',
      )}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        aria-hidden
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-lg',
          'border-2 lg:size-7',
          checked
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-muted-foreground/40',
        )}
      >
        {checked ? <Check className="size-5" strokeWidth={3} /> : null}
      </span>
      <span className="min-w-0 flex-1 text-lg wrap-anywhere lg:text-base">
        {children}
      </span>
      {trailing}
    </label>
  );
}
