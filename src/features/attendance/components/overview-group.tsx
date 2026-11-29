import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

type OverviewPillTone = 'warning' | 'success' | 'neutral';

const PILL_TONES: Record<OverviewPillTone, string> = {
  warning: 'bg-warning text-warning-foreground',
  success: 'bg-success-soft text-success-soft-foreground',
  neutral: 'bg-muted text-muted-foreground',
};

type OverviewPillProps = {
  tone: OverviewPillTone;
  className?: string;
  children: ReactNode;
};

// Pastille de l'écran « Présences » : total d'un groupe, « À saisir » ou « 8 / 9
// présents ». Texte de 16 px, comme les autres badges.
export function OverviewPill({ tone, className, children }: OverviewPillProps) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-3 py-1 text-base font-semibold tabular-nums',
        PILL_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

type OverviewGroupProps = {
  title: string;
  // Total du groupe (`meta.counts`), qui peut dépasser les lignes affichées.
  count: number;
  // « À saisir » : pastille ambre. Les autres groupes : pastille grise.
  highlighted?: boolean;
  children: ReactNode;
};

// Groupe de l'écran « Présences » (À saisir, À venir, Déjà saisis) : titre en
// capitales avec son total, puis les lignes. Le titre est au-dessus de la carte
// sous `lg`, dans la carte dès `lg` (comme `ProfileSection`).
export function OverviewGroup({
  title,
  count,
  highlighted = false,
  children,
}: OverviewGroupProps) {
  // Identifiant sans espaces : `aria-labelledby` découpe sa valeur dessus.
  const id = useId();

  return (
    <section aria-labelledby={id} className="space-y-3 lg:space-y-0">
      <h2
        id={id}
        className="flex items-center gap-2 px-2 font-sans text-sm font-bold tracking-widest text-muted-foreground uppercase lg:rounded-t-2xl lg:border lg:border-b-0 lg:bg-card lg:px-6 lg:py-4"
      >
        {title}
        <OverviewPill
          tone={highlighted ? 'warning' : 'neutral'}
          className="px-2.5 py-0.5 font-bold tracking-normal"
        >
          {count}
        </OverviewPill>
      </h2>
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card lg:rounded-t-none">
        {children}
      </ul>
    </section>
  );
}
