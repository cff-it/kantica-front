import { History, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getFullName } from '@/lib/names';
import { cn } from '@/lib/utils';

import type { EventDuesRow } from '../types';

type DuesRowActionsProps = {
  row: EventDuesRow;
  canRecord: boolean;
  onRecord: (row: EventDuesRow, opener: HTMLElement) => void;
  onShowPayments: (row: EventDuesRow, opener: HTMLElement) => void;
  // Tableau (dès `lg`) : libellés courts, boutons côte à côte.
  compact?: boolean;
};

// Actions d'une ligne du tableau des cotisations (KAN-120) : « Enregistrer un
// paiement » quand la personne doit encore, et « Paiements » quand elle en a
// (annulés compris). Le nom de la personne complète le nom accessible : une
// liste de boutons tous nommés « Paiements » ne dirait pas de qui il s'agit.
export function DuesRowActions({
  row,
  canRecord,
  onRecord,
  onShowPayments,
  compact = false,
}: DuesRowActionsProps) {
  const name = getFullName(row.member) || 'Nom non renseigné';
  const count = row.payments.length;

  if (!canRecord && count === 0) {
    return null;
  }

  const buttonClass = cn(
    'gap-2 rounded-xl text-base font-semibold',
    compact ? 'h-11 px-3' : 'h-12 w-full justify-start px-4 sm:w-auto',
  );

  return (
    <div
      className={cn(
        'flex gap-2',
        compact ? 'flex-wrap justify-end' : 'flex-col sm:flex-row sm:flex-wrap',
      )}
    >
      {canRecord ? (
        <Button
          onClick={(clickEvent) => onRecord(row, clickEvent.currentTarget)}
          className={buttonClass}
        >
          <Plus aria-hidden className="size-5" />
          {compact ? 'Paiement' : 'Enregistrer un paiement'}
          <span className="sr-only">
            {compact ? ` à enregistrer pour ${name}` : ` pour ${name}`}
          </span>
        </Button>
      ) : null}
      {count > 0 ? (
        <Button
          variant="outline"
          onClick={(clickEvent) => onShowPayments(row, clickEvent.currentTarget)}
          className={buttonClass}
        >
          <History aria-hidden className="size-5" />
          {`Paiements (${count})`}
          <span className="sr-only">{` de ${name}`}</span>
        </Button>
      ) : null}
    </div>
  );
}
