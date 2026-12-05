import { UserRoundPlus } from 'lucide-react';
import { useId, type Ref } from 'react';

import { Button } from '@/components/ui/button';
import { getExternalTypeLabel } from '@/features/members';

import { SUBSCRIPTION_GUESTS_MAX } from '../schemas';
import type { SubscriptionGuest } from '../types';
import { getGuestName } from '../utils';

type SubscriptionGuestsFieldProps = {
  guests: SubscriptionGuest[];
  // Groupe du champ : il reçoit le focus quand « Ajouter un invité » disparaît
  // (dix invités choisis).
  groupRef: Ref<HTMLDivElement>;
  // « Ajouter un invité » : il reçoit le focus au retour du choix, après un
  // retrait et sur une erreur du back (`guest_ids`).
  addButtonRef: Ref<HTMLButtonElement>;
  error?: string;
  onAdd: () => void;
  onRemove: (guest: SubscriptionGuest) => void;
};

// Invités d'une inscription (KAN-119), facultatifs : des externes de la
// chorale, dix au plus. Chaque invité avec son type et « Retirer » ; « Ajouter
// un invité » ouvre le choix dans la même fenêtre (`ExternalChooser`). Un
// invité absent de la liste se signale dans le message.
export function SubscriptionGuestsField({
  guests,
  groupRef,
  addButtonRef,
  error,
  onAdd,
  onRemove,
}: SubscriptionGuestsFieldProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : null].filter(Boolean).join(' ');
  const full = guests.length >= SUBSCRIPTION_GUESTS_MAX;

  return (
    <div
      ref={groupRef}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      tabIndex={-1}
      className="space-y-2 outline-none"
    >
      <p id={labelId} className="text-base font-semibold">
        Invités
        <span className="font-normal text-muted-foreground">
          {' (facultatif)'}
        </span>
      </p>
      {guests.length > 0 ? (
        <ul className="divide-y rounded-xl border border-input dark:bg-input/30">
          {guests.map((guest) => (
            <li
              key={guest.id}
              className="flex min-h-12 items-center gap-2 py-1 pr-1 pl-4"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-base wrap-anywhere">
                  {getGuestName(guest)}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {getExternalTypeLabel(guest.type)}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onRemove(guest)}
                className="h-11 rounded-lg px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
              >
                Retirer
                <span className="sr-only">{` ${getGuestName(guest)}`}</span>
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {full ? null : (
        <Button
          ref={addButtonRef}
          type="button"
          variant="outline"
          aria-describedby={describedBy}
          onClick={onAdd}
          className="h-12 w-full justify-start gap-2 rounded-xl px-4 text-base font-semibold text-link hover:text-link"
        >
          <UserRoundPlus aria-hidden className="size-5" />
          Ajouter un invité
        </Button>
      )}
      <p id={hintId} className="text-sm text-muted-foreground">
        {full
          ? `${SUBSCRIPTION_GUESTS_MAX} invités au plus : retirez-en un pour en choisir un autre.`
          : `Parmi les externes de la chorale, ${SUBSCRIPTION_GUESTS_MAX} au plus.`}
      </p>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
