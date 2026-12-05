import { formatAriary } from '@/lib/ariary';
import { cn } from '@/lib/utils';

import type { DuesSituation } from '../types';

type DuesFiguresProps = {
  situation: DuesSituation;
  // Précision sous « Dû » : pour qui la cotisation est due (« pour vous et
  // 1 invité », « avec 2 invités »).
  dueDetail?: string;
  className?: string;
};

// Chiffres d'une situation (KAN-120) : dû, payé, puis reste à payer, ou ce qui
// est à rendre quand le payé dépasse le dû (inscription ou événement annulés
// après un paiement). Trois colonnes, qui tiennent à 390 px.
export function DuesFigures({ situation, dueDetail, className }: DuesFiguresProps) {
  const overpaid = situation.overpaid > 0;

  return (
    <dl className={cn('grid grid-cols-3 gap-3', className)}>
      <div className="min-w-0">
        <dt className="text-sm text-muted-foreground">Dû</dt>
        <dd className="text-base font-semibold tabular-nums">
          {formatAriary(situation.due)}
        </dd>
        {dueDetail ? (
          <dd className="text-sm text-muted-foreground">{dueDetail}</dd>
        ) : null}
      </div>
      <div className="min-w-0">
        <dt className="text-sm text-muted-foreground">Payé</dt>
        <dd className="text-base font-semibold tabular-nums">
          {formatAriary(situation.paid)}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-sm text-muted-foreground">
          {overpaid ? 'À rendre' : 'Reste'}
        </dt>
        <dd
          className={cn(
            'text-base font-semibold tabular-nums',
            overpaid && 'text-failure-foreground',
          )}
        >
          {formatAriary(overpaid ? situation.overpaid : situation.remaining)}
        </dd>
      </div>
    </dl>
  );
}
