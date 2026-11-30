import { useId } from 'react';

import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';

import type { AttendanceHistoryItem } from '../types';
import {
  formatHistoryDate,
  getEventDateParts,
  groupHistoryByMonth,
  type HistoryMonth,
} from '../utils';
import { AttendanceStatusBadge } from './attendance-status-badge';

// Liste de l'historique (KAN-22, maquettes 02-Historique-presence) : sous
// `lg`, groupée par mois (« OCTOBRE 2026 »), une ligne par événement (jour
// abrégé et numéro, nom, badge) ; dès `lg`, un tableau Date, Événement,
// Statut. Une seule mise en page montée à la fois.
export function AttendanceHistoryList({
  items,
}: {
  items: AttendanceHistoryItem[];
}) {
  const isLarge = useMediaQuery(LG_MEDIA_QUERY);

  return isLarge ? (
    <HistoryTable items={items} />
  ) : (
    <div className="space-y-5">
      {groupHistoryByMonth(items).map((month) => (
        <HistoryMonthGroup key={month.label} month={month} />
      ))}
    </div>
  );
}

function HistoryMonthGroup({
  month,
}: {
  month: HistoryMonth<AttendanceHistoryItem>;
}) {
  // Identifiant sans espaces : `aria-labelledby` découpe sa valeur dessus.
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <h2
        id={titleId}
        className="font-sans text-[13px] font-bold tracking-[0.12em] text-muted-foreground uppercase"
      >
        {month.label}
      </h2>
      <ul className="mt-1 divide-y divide-border/70">
        {month.items.map((item) => {
          const { weekday, day } = getEventDateParts(item.date_start);

          return (
            <li key={item.id} className="flex min-h-15 items-center gap-4 py-1.5">
              <p className="w-11 shrink-0 text-center leading-none">
                <span className="block text-xs font-bold text-muted-foreground uppercase">
                  {weekday}
                </span>
                <span className="mt-1 block text-xl font-bold">{day}</span>
              </p>
              <p className="min-w-0 flex-1 text-lg wrap-anywhere">
                {item.name}
              </p>
              <AttendanceStatusBadge present={item.present} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function HistoryTable({ items }: { items: AttendanceHistoryItem[] }) {
  return (
    <div className="overflow-hidden rounded-3xl border bg-card">
      <table className="w-full table-fixed text-left">
        <thead>
          <tr className="border-b text-xs font-bold tracking-widest text-muted-foreground uppercase">
            <th scope="col" className="w-[28.4%] px-5 py-3 font-bold">
              Date
            </th>
            <th scope="col" className="w-[45.8%] px-5 py-3 font-bold">
              Événement
            </th>
            <th scope="col" className="px-5 py-3 font-bold">
              Statut
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {items.map((item) => (
            <tr key={item.id} className="h-[51px]">
              <td className="px-5 text-muted-foreground">
                {formatHistoryDate(item.date_start)}
              </td>
              <td className="px-5 wrap-anywhere">{item.name}</td>
              <td className="px-5">
                <AttendanceStatusBadge present={item.present} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
