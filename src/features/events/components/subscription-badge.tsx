import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

import type { ListSubscriptionBadge } from '../types';

const BADGES: Record<
  ListSubscriptionBadge,
  { label: string; className: string }
> = {
  subscribed: {
    label: 'Inscrit',
    className: 'bg-secondary text-secondary-foreground',
  },
  open: {
    label: 'Inscriptions ouvertes',
    className: 'bg-success-soft text-success-soft-foreground',
  },
};

// Inscription dans la liste « À venir » (KAN-119) : « Inscrit », avec une
// coche, ou « Inscriptions ouvertes ». Texte de 16 px, comme les autres badges.
export function SubscriptionBadge({ kind }: { kind: ListSubscriptionBadge }) {
  const badge = BADGES[kind];

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-0.5 text-base font-semibold',
        badge.className,
      )}
    >
      {kind === 'subscribed' ? <Check aria-hidden className="size-4" /> : null}
      {badge.label}
    </span>
  );
}
