import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { formatAriary } from '@/lib/ariary';

import {
  canRecordDuesPayment,
  formatDuesPeople,
  getDuesRowId,
} from '../dues';
import type { EventDuesRow } from '../types';
import { formatSubscriptionDay } from '../utils';
import { DuesRowActions } from './dues-row-actions';
import { DuesStateBadge } from './dues-state-badge';
import { SubscriberName } from './subscriber-name';

type DuesListProps = {
  rows: EventDuesRow[];
  eventCancelled: boolean;
  onRecord: (row: EventDuesRow, opener: HTMLElement) => void;
  onShowPayments: (row: EventDuesRow, opener: HTMLElement) => void;
};

// Ce que la ligne précise sous le nom : invités, ou annulation de
// l'inscription (elle ne doit plus rien, ce qu'elle a payé est à rendre).
function getRowDetail(row: EventDuesRow): string {
  return row.subscription.cancelled_at
    ? `Inscription annulée ${formatSubscriptionDay(row.subscription.cancelled_at)}`
    : formatDuesPeople(row.subscription.guests_count);
}

// Mise en page mobile (sous `lg`) : une ligne par inscrit, le nom, la
// situation en un badge, le dû et le payé, puis les boutons. La ligne prend
// le focus quand le bouton qui avait ouvert une fenêtre a disparu (tout est
// payé).
function DuesRows({ rows, eventCancelled, onRecord, onShowPayments }: DuesListProps) {
  return (
    <ul className="divide-y rounded-2xl border bg-card text-card-foreground">
      {rows.map((row) => (
        <li
          key={row.member.id}
          id={getDuesRowId(row.member.id)}
          tabIndex={-1}
          className="space-y-3 px-4 py-4 outline-none focus-visible:bg-muted/50"
        >
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <div className="min-w-0 space-y-1">
              <SubscriberName member={row.member} />
              <p className="text-base text-muted-foreground">
                {getRowDetail(row)}
              </p>
            </div>
            <DuesStateBadge situation={row} />
          </div>
          <p className="text-base tabular-nums">
            {`Dû ${formatAriary(row.due)} · Payé ${formatAriary(row.paid)}`}
          </p>
          <DuesRowActions
            row={row}
            canRecord={canRecordDuesPayment(row, eventCancelled)}
            onRecord={onRecord}
            onShowPayments={onShowPayments}
          />
        </li>
      ))}
    </ul>
  );
}

// Mise en page web (dès `lg`) : colonnes Inscrit, Dû, Payé, Situation, et
// les boutons de chaque ligne. Il défile dans sa carte s'il ne tient pas.
function DuesTable({ rows, eventCancelled, onRecord, onShowPayments }: DuesListProps) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border bg-card text-card-foreground">
      <table className="w-full text-left text-base">
        <thead>
          <tr className="border-b text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <th scope="col" className="px-5 py-4">
              Inscrit
            </th>
            <th scope="col" className="px-5 py-4 text-right">
              Dû
            </th>
            <th scope="col" className="px-5 py-4 text-right">
              Payé
            </th>
            <th scope="col" className="px-5 py-4">
              Situation
            </th>
            <th scope="col" className="px-5 py-4">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr
              key={row.member.id}
              id={getDuesRowId(row.member.id)}
              tabIndex={-1}
              className="outline-none focus-visible:bg-muted/50"
            >
              <td className="px-5 py-3">
                <SubscriberName member={row.member} className="text-base" />
                <p className="text-base text-muted-foreground">
                  {getRowDetail(row)}
                </p>
              </td>
              <td className="px-5 py-3 text-right whitespace-nowrap tabular-nums">
                {formatAriary(row.due)}
              </td>
              <td className="px-5 py-3 text-right whitespace-nowrap tabular-nums">
                {formatAriary(row.paid)}
              </td>
              <td className="px-5 py-3">
                <DuesStateBadge situation={row} />
              </td>
              <td className="px-5 py-3">
                <DuesRowActions
                  row={row}
                  canRecord={canRecordDuesPayment(row, eventCancelled)}
                  onRecord={onRecord}
                  onShowPayments={onShowPayments}
                  compact
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Lignes du tableau des cotisations (KAN-120) : deux mises en page, une seule
// montée à la fois (comme la liste des externes).
export function DuesList(props: DuesListProps) {
  const isDesktop = useMediaQuery(LG_MEDIA_QUERY);

  return isDesktop ? <DuesTable {...props} /> : <DuesRows {...props} />;
}
