import { cn } from '@/lib/utils';

import {
  formatRankingTotal,
  getRankingFirstName,
  getRankingLastName,
  getRankLabel,
  type RankingUnit,
} from '../rankings';
import type { RankingEntry } from '../types';

// Les trois places du podium, dans l'ordre des rangs (celui de la lecture) :
// le 1er au centre, le 2e à gauche, le 3e à droite (`order`). Tailles relevées
// sur les maquettes 03-Classements : avatar de 76 px (84 px dès `lg`) pour le
// 1er, 60 px (66 px) pour les autres ; marches de 104, 76 et 58 px (120, 88 et
// 66 px dès `lg`).
const PLACES = [
  {
    rank: 1,
    order: 'order-2',
    avatar: 'size-19 border-medal-gold text-2xl lg:size-21 lg:text-[26px]',
    step: 'h-26 bg-podium-step-1 lg:h-30',
  },
  {
    rank: 2,
    order: 'order-1',
    avatar: 'size-15 border-medal-silver text-xl lg:size-16.5 lg:text-[22px]',
    step: 'h-19 bg-podium-step-2 lg:h-22',
  },
  {
    rank: 3,
    order: 'order-3',
    avatar: 'size-15 border-medal-bronze text-xl lg:size-16.5 lg:text-[22px]',
    step: 'h-14.5 bg-podium-step-3 lg:h-16.5',
  },
] as const;

type Place = (typeof PLACES)[number];

type RankingPodiumProps = {
  // Les trois premiers rangs (moins s'il y a moins de membres classés).
  entries: RankingEntry[];
  unit: RankingUnit;
  // « Merci pour votre fidélité ! »
  thanks: string;
};

// Podium d'un classement (KAN-3), dans le cadre crème de `RankingCard` :
// remerciement en italique, puis les trois premiers, chacun avec son avatar
// cerclé d'or, d'argent ou de bronze, son prénom (et son nom dès `lg`), son
// total et sa marche numérotée. Une place sans membre garde sa marche. Le
// podium sert aussi au Top 3 de l'animation.
export function RankingPodium({ entries, unit, thanks }: RankingPodiumProps) {
  return (
    <>
      <p className="text-center font-heading text-[22px] leading-tight text-podium-foreground italic lg:mt-0.5 lg:text-[26px]">
        {thanks}
      </p>
      <ol className="mt-3.5 grid grid-cols-3 items-end gap-2 lg:mt-4 lg:gap-3">
        {PLACES.map((place) => {
          const entry = entries.find((line) => line.rank === place.rank);

          return (
            <li
              key={place.rank}
              aria-hidden={entry ? undefined : true}
              className={cn(
                'flex min-w-0 flex-col items-center text-center',
                place.order,
              )}
            >
              {entry ? (
                <PodiumPerson entry={entry} place={place} unit={unit} />
              ) : null}
              <span
                aria-hidden
                className={cn(
                  'mt-1.5 flex w-full justify-center rounded-t-xl pt-4 font-heading text-[32px] leading-none text-podium-step-foreground lining-nums lg:mt-2',
                  place.step,
                )}
              >
                {place.rank}
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function PodiumPerson({
  entry,
  place,
  unit,
}: {
  entry: RankingEntry;
  place: Place;
  unit: RankingUnit;
}) {
  const lastName = getRankingLastName(entry);

  return (
    <>
      <span
        aria-hidden
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full border-4 bg-podium-avatar font-bold text-podium-avatar-foreground',
          place.avatar,
        )}
      >
        {entry.initials}
      </span>
      <p className="mt-2 w-full leading-5 font-bold wrap-anywhere lg:text-lg lg:leading-6">
        <span className="sr-only">{getRankLabel(entry.rank)} : </span>
        {getRankingFirstName(entry)}
        {lastName ? <span className="max-lg:sr-only"> {lastName}</span> : null}
      </p>
      <p className="text-sm leading-5 text-podium-muted lg:text-[15px]">
        {formatRankingTotal(entry.total, unit)}
      </p>
    </>
  );
}
