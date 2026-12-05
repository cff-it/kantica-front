import { UserRoundPlus } from 'lucide-react';
import { useId, type Ref } from 'react';

import { Button } from '@/components/ui/button';
import type { CommissionMember } from '@/features/members';
import { getFullName } from '@/lib/names';

type EventManagerFieldProps = {
  manager: CommissionMember | null;
  // Bouton « Choisir un membre » ou « Changer » : il reçoit le focus au retour
  // du choix et sur une erreur du back (`manager_id`).
  buttonRef: Ref<HTMLButtonElement>;
  hint: string;
  error?: string;
  onChoose: () => void;
  onRemove: () => void;
};

// Responsable d'un événement (KAN-117), facultatif : un membre. Sans
// responsable, « Choisir un membre » ; avec, son nom, « Changer » et
// « Retirer ». Le choix se fait dans la même fenêtre (`MemberChooser`).
export function EventManagerField({
  manager,
  buttonRef,
  hint,
  error,
  onChoose,
  onRemove,
}: EventManagerFieldProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const nameId = `${id}-name`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [manager ? nameId : null, hintId, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div role="group" aria-labelledby={labelId} className="space-y-2">
      <p id={labelId} className="text-base font-semibold">
        Responsable
        <span className="font-normal text-muted-foreground">
          {' (facultatif)'}
        </span>
      </p>
      {manager ? (
        <div className="flex min-h-12 items-center gap-1 rounded-xl border border-input py-1 pr-1 pl-4 dark:bg-input/30">
          <p id={nameId} className="min-w-0 flex-1 text-base wrap-anywhere">
            {getFullName(manager)}
          </p>
          <Button
            ref={buttonRef}
            type="button"
            variant="ghost"
            aria-describedby={describedBy}
            onClick={onChoose}
            className="h-11 rounded-lg px-3 text-base font-semibold text-link hover:text-link"
          >
            Changer
            <span className="sr-only"> de responsable</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onRemove}
            className="h-11 rounded-lg px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
          >
            Retirer
            <span className="sr-only">{` ${getFullName(manager)}`}</span>
          </Button>
        </div>
      ) : (
        <Button
          ref={buttonRef}
          type="button"
          variant="outline"
          aria-describedby={describedBy}
          onClick={onChoose}
          className="h-12 w-full justify-start gap-2 rounded-xl px-4 text-base font-semibold text-link hover:text-link"
        >
          <UserRoundPlus aria-hidden className="size-5" />
          Choisir un membre
        </Button>
      )}
      <p id={hintId} className="text-sm text-muted-foreground">
        {hint}
      </p>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
