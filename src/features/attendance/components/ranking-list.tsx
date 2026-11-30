import {
  getRankingFirstName,
  getRankingLastName,
  getRankingUnitLabel,
  getRankLabel,
  type RankingUnit,
} from '../rankings';
import type { RankingEntry } from '../types';

type RankingListProps = {
  // Rangs 4 à 7 du classement (aucun : la liste n'est pas rendue).
  entries: RankingEntry[];
  unit: RankingUnit;
};

// Suite d'un classement sous le podium (KAN-3) : rang en chiffre bleu, prénom
// en gras et nom, total à droite (« 141 » sous `lg`, « 141 présences » dès
// `lg`). Carte à part sous `lg` (lignes de 57 px), bas de la carte du
// classement dès `lg` (lignes de 55 px), relevés sur les maquettes.
export function RankingList({ entries, unit }: RankingListProps) {
  if (entries.length === 0) {
    return null;
  }

  return (
    <ol className="mt-4 divide-y overflow-hidden rounded-2xl border bg-card lg:mt-0 lg:rounded-none lg:border-x-0 lg:border-b-0">
      {entries.map((entry) => {
        const lastName = getRankingLastName(entry);

        return (
          <li
            key={entry.id}
            className="flex min-h-[57px] items-center px-4 first:min-h-14 lg:min-h-[55px] lg:px-5 lg:first:min-h-13.5"
          >
            <span
              aria-hidden
              className="w-11 shrink-0 font-heading text-[26px] leading-none text-link lining-nums"
            >
              {entry.rank}
            </span>
            <p className="min-w-0 flex-1 text-[19px] wrap-anywhere lg:text-lg">
              <span className="sr-only">{getRankLabel(entry.rank)} : </span>
              <span className="font-bold">{getRankingFirstName(entry)}</span>
              {lastName ? ` ${lastName}` : null}
            </p>
            <p className="ml-4 shrink-0 text-[17px] font-semibold text-ranking-total lg:text-lg">
              {entry.total}
              <span className="max-lg:sr-only">
                {` ${getRankingUnitLabel(entry.total, unit)}`}
              </span>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
