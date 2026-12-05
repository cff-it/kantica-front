import { formatAriary } from '@/lib/ariary';
import { cn } from '@/lib/utils';

import { formatOwingCount, formatSettledCount } from '../dues';
import type { EventDuesTotals } from '../types';

type SummaryTileProps = {
  label: string;
  value: string;
  detail: string;
  tone?: 'default' | 'failure';
};

function SummaryTile({ label, value, detail, tone = 'default' }: SummaryTileProps) {
  return (
    <div
      className={cn(
        'min-w-0 space-y-1 rounded-2xl border p-4',
        tone === 'failure' ? 'border-failure-foreground/25 bg-failure' : 'bg-card',
      )}
    >
      <dt
        className={cn(
          'text-base',
          tone === 'failure' ? 'text-failure-foreground' : 'text-muted-foreground',
        )}
      >
        {label}
      </dt>
      <dd
        className={cn(
          'font-heading text-3xl font-semibold tabular-nums',
          tone === 'failure' && 'text-failure-foreground',
        )}
      >
        {value}
      </dd>
      <dd
        className={cn(
          'text-base',
          tone === 'failure' ? 'text-failure-foreground' : 'text-muted-foreground',
        )}
      >
        {detail}
      </dd>
    </div>
  );
}

// Totaux du tableau des cotisations (KAN-120) : l'encaissé sur le dû, le reste
// à encaisser et qui doit encore, puis, s'il y en a, le trop-perçu à rendre
// (inscriptions ou événement annulés après un paiement).
export function DuesSummary({ totals }: { totals: EventDuesTotals }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <SummaryTile
        label="Encaissé"
        value={formatAriary(totals.paid)}
        detail={
          totals.due > 0 ? `sur ${formatAriary(totals.due)} dus` : "Rien n'est dû"
        }
      />
      <SummaryTile
        label="Reste à encaisser"
        value={formatAriary(totals.remaining)}
        detail={[
          totals.owing_count > 0
            ? formatOwingCount(totals.owing_count)
            : 'Personne ne doit plus rien',
          totals.settled_count > 0
            ? formatSettledCount(totals.settled_count)
            : null,
        ]
          .filter((part) => part !== null)
          .join(' · ')}
      />
      {totals.overpaid > 0 ? (
        <SummaryTile
          label="À rendre"
          value={formatAriary(totals.overpaid)}
          detail="Payé en trop, après une annulation"
          tone="failure"
        />
      ) : null}
    </dl>
  );
}
