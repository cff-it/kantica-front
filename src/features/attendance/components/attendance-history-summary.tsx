import { formatRankingSince } from '../rankings';
import type { AttendanceHistoryMeta } from '../types';
import { getHistorySummaryLabel } from '../utils';

// Cartes du haut de l'historique (KAN-22, maquettes 02-Historique-presence) :
// « 8/10 présences sur les 10 derniers événements » sur fond bleu très clair ;
// dès `lg`, une seconde carte « 149 répétitions depuis janvier 2023 » (le
// total du Top 7, qui ne compte que les répétitions depuis KAN-122), que la
// maquette mobile n'a pas. Sans événement dans l'historique, la première carte
// n'est pas affichée.
export function AttendanceHistorySummary({
  meta,
}: {
  meta: AttendanceHistoryMeta;
}) {
  const { present, events } = meta.summary;
  const since = meta.presences_since;

  return (
    // `-mt-3` sous `lg` : la carte est à 12 px du titre sur la maquette mobile
    // (24 px dès `lg`, l'écart de la page).
    <div className="-mt-3 grid gap-4 lg:mt-0 lg:grid-cols-[repeat(2,minmax(0,22rem))]">
      {events > 0 ? (
        <section className="flex items-center gap-5 rounded-2xl bg-attendance-summary px-5 py-3.5 lg:block lg:rounded-3xl lg:px-5.5 lg:py-5">
          <p className="shrink-0 font-heading leading-none lining-nums">
            <span className="text-[46px] leading-none font-semibold text-link lg:text-[44px]">
              {present}
            </span>
            <span className="text-[26px] text-muted-foreground">/{events}</span>
          </p>
          <p className="text-base leading-snug lg:leading-normal">
            {getHistorySummaryLabel(present, events)}
          </p>
        </section>
      ) : null}
      <section className="hidden rounded-3xl border bg-card px-5.5 py-5 lg:block">
        <p className="font-heading text-[44px] leading-none font-semibold lining-nums">
          {since.total}
        </p>
        <p className="text-muted-foreground">
          {since.total > 1 ? 'répétitions' : 'répétition'} depuis{' '}
          {formatRankingSince(since.since)}
        </p>
      </section>
    </div>
  );
}
