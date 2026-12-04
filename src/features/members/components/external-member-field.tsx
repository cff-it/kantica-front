import { UserRoundPlus } from 'lucide-react';
import { useId, type Ref } from 'react';

import { Button } from '@/components/ui/button';
import { getFullName } from '@/lib/names';

import type { CommissionMember } from '../types';

type ExternalMemberFieldProps = {
  member: CommissionMember | null;
  // Bouton « Choisir un membre » ou « Changer » : il reçoit le focus au retour
  // du choix et sur une erreur du back (`member_id`).
  buttonRef: Ref<HTMLButtonElement>;
  error?: string;
  onChoose: () => void;
  onRemove: () => void;
};

// Membre de rattachement d'un externe (KAN-115), facultatif : la famille d'un
// membre lui est rattachée et figure sur sa fiche. Sans membre, « Choisir un
// membre » ; avec, son nom, « Changer » et « Retirer ». Le choix se fait dans
// la même fenêtre (`ExternalMemberChooser`).
export function ExternalMemberField({
  member,
  buttonRef,
  error,
  onChoose,
  onRemove,
}: ExternalMemberFieldProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const nameId = `${id}-name`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [member ? nameId : null, hintId, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div role="group" aria-labelledby={labelId} className="space-y-2">
      <p id={labelId} className="text-base font-semibold">
        Membre de rattachement
        <span className="font-normal text-muted-foreground">
          {' (facultatif)'}
        </span>
      </p>
      {member ? (
        <div className="flex min-h-12 items-center gap-1 rounded-xl border border-input py-1 pr-1 pl-4 dark:bg-input/30">
          <p id={nameId} className="min-w-0 flex-1 text-base wrap-anywhere">
            {getFullName(member)}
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
            <span className="sr-only"> de membre de rattachement</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onRemove}
            className="h-11 rounded-lg px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
          >
            Retirer
            <span className="sr-only">{` ${getFullName(member)}`}</span>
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
        Pour la famille d'un membre : l'externe figure sur sa fiche.
      </p>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
