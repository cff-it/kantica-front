import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

import { getDuesState, getDuesStateLabel, type DuesState } from '../dues';
import type { DuesSituation } from '../types';

const STATE_CLASSES: Record<DuesState, string> = {
  owing: 'bg-warning text-warning-foreground',
  settled: 'bg-success-soft text-success-soft-foreground',
  overpaid: 'bg-failure text-failure-foreground',
  none: 'bg-muted text-muted-foreground',
};

type DuesStateBadgeProps = {
  situation: DuesSituation;
  // Situation du compte connecté : « À vous rendre » au lieu de « À rendre ».
  own?: boolean;
  className?: string;
};

// Situation d'une personne pour une cotisation (KAN-120) : « Reste
// 15 000 Ar », « Tout payé » (avec une coche), « À rendre 8 000 Ar » ou
// « Rien à payer ». Texte de 16 px, comme les autres badges.
export function DuesStateBadge({
  situation,
  own = false,
  className,
}: DuesStateBadgeProps) {
  const state = getDuesState(situation);

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-0.5 text-base font-semibold whitespace-nowrap',
        STATE_CLASSES[state],
        className,
      )}
    >
      {state === 'settled' ? <Check aria-hidden className="size-4" /> : null}
      {getDuesStateLabel(situation, own)}
    </span>
  );
}
