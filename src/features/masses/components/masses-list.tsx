import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { getMassPath } from '@/lib/paths';

import type { Mass } from '../types';
import { getPartsLabel } from '../utils';
import { CycleBadge } from './cycle-badge';
import { MassBadges } from './mass-badges';
import { MassDateBlock } from './mass-date-block';
import { SeasonBadge } from './season-badge';

// Valeur affichée quand une colonne n'a rien (messe créée avant KAN-21).
const EMPTY_VALUE = '-';

// Nom d'une messe créée avant KAN-21, sans nom liturgique.
const UNNAMED_MASS = 'Messe sans nom';

type MassesListProps = {
  masses: Mass[];
};

// Mise en page mobile (sous `lg`, maquette mobile 01-Liste-messes) : une carte
// par messe, bloc date à gauche, nom en Cormorant Garamond (chiffres alignés,
// `lining-nums` : « 33e » et non les chiffres elzéviriens de la police, comme
// sur les maquettes), badges du temps et du cycle. Toute la carte ouvre la composition de la messe. L'icône de
// duplication de la maquette attend US-21.
function MassCards({ masses }: MassesListProps) {
  return (
    <ul className="grid gap-3">
      {masses.map((mass) => (
        <li key={mass.id}>
          <Link
            to={getMassPath(mass.id)}
            className="flex gap-4 rounded-2xl border bg-card p-3.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <MassDateBlock date={mass.date} className="self-stretch" />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-heading text-[21px] leading-tight font-semibold wrap-anywhere lining-nums">
                {mass.liturgical_name ?? UNNAMED_MASS}
              </p>
              <MassBadges mass={mass} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Mise en page web (dès `lg`, maquette web 01-Liste-messes) : colonnes Date,
// Nom liturgique, Temps, Cycle et Chants, puis « Composer », qui ouvre la
// composition. L'icône de duplication attend US-21. Dès `xl`, les colonnes
// prennent les largeurs de la maquette (relevées à 1440 px) ; en dessous, les
// marges se resserrent et le nom passe à la ligne entre les mots, pour que le
// tableau tienne à côté de la barre latérale dès 1024 px.
function MassesTable({ masses }: MassesListProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-left text-base">
        <thead>
          <tr className="border-b text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <th scope="col" className="py-3.5 pr-3 pl-4 xl:w-24 xl:pr-5">
              Date
            </th>
            <th scope="col" className="min-w-32 px-3 py-3.5 xl:px-5">
              Nom liturgique
            </th>
            <th scope="col" className="px-3 py-3.5 xl:w-47 xl:px-5">
              Temps
            </th>
            <th scope="col" className="px-3 py-3.5 xl:w-28 xl:px-5">
              Cycle
            </th>
            <th scope="col" className="px-3 py-3.5 xl:w-39 xl:px-5">
              Chants
            </th>
            <th scope="col" className="px-3 py-3.5 xl:w-46 xl:px-5">
              <span className="sr-only">Composition</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {masses.map((mass) => {
            const name = mass.liturgical_name ?? UNNAMED_MASS;

            return (
              <tr key={mass.id}>
                <td className="py-3 pr-3 pl-4 xl:pr-5">
                  <MassDateBlock date={mass.date} />
                </td>
                <td className="px-3 py-3 font-heading text-[21px] leading-tight font-semibold wrap-break-word lining-nums xl:px-5">
                  {name}
                </td>
                <td className="px-3 py-3 xl:px-5">
                  <SeasonBadge season={mass.liturgical_season} />
                </td>
                <td className="px-3 py-3 xl:px-5">
                  {mass.prayer_cycle ? (
                    <CycleBadge cycle={mass.prayer_cycle} />
                  ) : (
                    EMPTY_VALUE
                  )}
                </td>
                <td className="px-3 py-3 text-muted-foreground tabular-nums xl:px-5 xl:whitespace-nowrap">
                  {mass.parts_count === undefined
                    ? EMPTY_VALUE
                    : getPartsLabel(
                        mass.ready_parts_count ?? 0,
                        mass.parts_count,
                      )}
                </td>
                <td className="px-3 py-3 xl:px-5">
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-xl px-3 text-base font-semibold text-link xl:px-4"
                  >
                    <Link
                      to={getMassPath(mass.id)}
                      aria-label={`Composer ${name}`}
                    >
                      Composer
                    </Link>
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Liste des messes : une seule des deux mises en page est montée, selon la
// bascule `lg` du layout (barre latérale ou barre d'onglets).
export function MassesList({ masses }: MassesListProps) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);

  return isWeb ? <MassesTable masses={masses} /> : <MassCards masses={masses} />;
}
