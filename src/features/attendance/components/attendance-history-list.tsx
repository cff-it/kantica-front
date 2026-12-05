import { useId, type Ref } from 'react';

import { EventTypeLabel } from '@/features/events';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { getChoirDateParts } from '@/lib/choir-time';

import type { AttendanceHistoryItem } from '../types';
import {
  formatHistoryDate,
  groupHistoryByMonth,
  type HistoryMonth,
} from '../utils';
import { AttendanceStatusBadge } from './attendance-status-badge';

// Liste de l'historique (KAN-22, maquettes 02-Historique-presence) : sous
// `lg`, groupée par mois (« OCTOBRE 2026 »), une ligne par événement (jour
// abrégé et numéro, nom et type, badge) ; dès `lg`, un tableau Date,
// Événement, Type, Statut. Le type est écrit depuis KAN-122 : l'historique
// garde tous les événements, alors que le Top 7 ne compte que les
// répétitions. Une seule mise en page montée à la fois. Chaque ligne peut
// recevoir le focus par programme (`tabIndex={-1}`, `data-history-row`) :
// après « Afficher les événements précédents » au clavier, il passe à la
// première ligne chargée (`useFirstNewRowFocus`, revue de la PR).
export function AttendanceHistoryList({
  items,
  listRef,
}: {
  items: AttendanceHistoryItem[];
  listRef?: Ref<HTMLDivElement>;
}) {
  const isLarge = useMediaQuery(LG_MEDIA_QUERY);

  return isLarge ? (
    <HistoryTable items={items} listRef={listRef} />
  ) : (
    <div ref={listRef} className="space-y-5">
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
          const { weekday, day } = getChoirDateParts(item.date_start);

          return (
            <li
              key={item.id}
              data-history-row={item.id}
              tabIndex={-1}
              className="flex min-h-15 items-center gap-4 rounded-md py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <p className="w-11 shrink-0 text-center leading-none">
                <span className="block text-xs font-bold text-muted-foreground uppercase">
                  {weekday}
                </span>
                <span className="mt-1 block text-xl font-bold">{day}</span>
              </p>
              <div className="min-w-0 flex-1">
                <p className="text-lg wrap-anywhere">{item.name}</p>
                <EventTypeLabel
                  type={item.type}
                  className="text-base text-muted-foreground"
                />
              </div>
              <AttendanceStatusBadge present={item.present} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function HistoryTable({
  items,
  listRef,
}: {
  items: AttendanceHistoryItem[];
  listRef?: Ref<HTMLDivElement>;
}) {
  return (
    <div ref={listRef} className="overflow-hidden rounded-3xl border bg-card">
      <table className="w-full table-fixed text-left">
        <thead>
          <tr className="border-b text-xs font-bold tracking-widest text-muted-foreground uppercase">
            <th scope="col" className="w-[22%] px-5 py-3 font-bold">
              Date
            </th>
            <th scope="col" className="w-[38%] px-5 py-3 font-bold">
              Événement
            </th>
            <th scope="col" className="w-[20%] px-5 py-3 font-bold">
              Type
            </th>
            <th scope="col" className="px-5 py-3 font-bold">
              Statut
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {items.map((item) => (
            <tr
              key={item.id}
              data-history-row={item.id}
              tabIndex={-1}
              className="h-[51px] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              <td className="px-5 text-muted-foreground">
                {formatHistoryDate(item.date_start)}
              </td>
              <td className="px-5 wrap-anywhere">{item.name}</td>
              <td className="px-5">
                <EventTypeLabel type={item.type} />
              </td>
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
