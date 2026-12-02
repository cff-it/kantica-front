import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { getMassEditPath, getMassPath } from '@/lib/paths';

import type { Mass } from '../types';
import { getSongsCountLabel } from '../composition';
import { CycleBadge } from './cycle-badge';
import { DuplicateMassButton } from './duplicate-mass-button';
import { DuplicateMassDialog } from './duplicate-mass-dialog';
import { MassBadges } from './mass-badges';
import { MassDateBlock } from './mass-date-block';
import { MassStatusBadge } from './mass-status-badge';
import { SeasonBadge } from './season-badge';

// Valeur affichée quand une colonne n'a rien (messe créée avant KAN-21).
const EMPTY_VALUE = '-';

// Nom d'une messe créée avant KAN-21, sans nom liturgique.
const UNNAMED_MASS = 'Messe sans nom';

type MassesListProps = {
  masses: Mass[];
};

type MassesLayoutProps = MassesListProps & {
  // Icône de duplication (KAN-24) : ouvre « Dupliquer la messe ».
  onDuplicate: (mass: Mass) => void;
};

// Mise en page mobile (sous `lg`, maquette mobile 01-Liste-messes) : une carte
// par messe, bloc date à gauche, nom en Cormorant Garamond (chiffres alignés,
// `lining-nums` : « 33e » et non les chiffres elzéviriens de la police, comme
// sur les maquettes), badges du statut du programme (KAN-110), du temps et du
// cycle. Toute la carte ouvre le programme en lecture (KAN-105) ; l'icône de
// duplication (KAN-24), à droite, est un bouton posé sur la carte, à côté du
// lien et non dedans.
function MassCards({ masses, onDuplicate }: MassesLayoutProps) {
  return (
    <ul className="grid gap-3">
      {masses.map((mass) => (
        <li key={mass.id} className="relative">
          <Link
            to={getMassPath(mass.uuid)}
            className="flex gap-4 rounded-2xl border bg-card p-3.5 pr-14 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <MassDateBlock
              date={mass.date}
              time={mass.time}
              className="self-stretch"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-heading text-[21px] leading-tight font-semibold wrap-anywhere lining-nums">
                {mass.liturgical_name ?? UNNAMED_MASS}
              </p>
              <MassBadges mass={mass} />
            </div>
          </Link>
          <DuplicateMassButton
            name={mass.liturgical_name ?? UNNAMED_MASS}
            variant="ghost"
            onClick={() => onDuplicate(mass)}
            className="absolute top-1/2 right-1 -translate-y-1/2"
          />
        </li>
      ))}
    </ul>
  );
}

// Mise en page web (dès `lg`, maquette web 01-Liste-messes) : colonnes Date,
// Nom liturgique, Statut (KAN-110 ; entre 1024 et 1280 px, le badge passe sous le
// nom, pour que le tableau tienne sans défilement), Temps, Cycle et Chants, puis
// « Modifier » (KAN-105, « Composer » avant), qui ouvre la modification, et
// l'icône de duplication (KAN-24). Le nom ouvre le programme en lecture, et son
// lien couvre la ligne (`after:absolute after:inset-0`, la ligne est
// `relative`) ; les boutons sont posés au-dessus (`relative z-10`), comme dans
// le répertoire. Dès `xl`, les colonnes
// prennent les largeurs de la maquette (relevées à 1440 px) ; en dessous, les
// marges se resserrent et le nom passe à la ligne entre les mots, pour que le
// tableau tienne à côté de la barre latérale dès 1024 px.
function MassesTable({ masses, onDuplicate }: MassesLayoutProps) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-left text-base">
        <thead>
          <tr className="border-b text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <th scope="col" className="py-3.5 pr-3 pl-4 xl:w-24 xl:pr-5">
              Date
            </th>
            <th scope="col" className="min-w-32 px-3 py-3.5 xl:px-5">
              Nom liturgique
            </th>
            <th scope="col" className="hidden px-3 py-3.5 xl:table-cell xl:px-5">
              Statut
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
            <th scope="col" className="px-3 py-3.5 xl:w-58 xl:px-5">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {masses.map((mass) => {
            const name = mass.liturgical_name ?? UNNAMED_MASS;

            return (
              <tr
                key={mass.id}
                className="relative transition-colors hover:bg-muted/50 has-focus-visible:bg-muted/50"
              >
                <td className="py-3 pr-3 pl-4 xl:pr-5">
                  <MassDateBlock date={mass.date} time={mass.time} />
                </td>
                <td className="px-3 py-3 font-heading text-[21px] leading-tight font-semibold wrap-break-word lining-nums xl:px-5">
                  <Link
                    to={getMassPath(mass.uuid)}
                    className="outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                  >
                    {name}
                  </Link>
                  <MassStatusBadge
                    status={mass.status}
                    className="mt-1.5 flex w-fit font-sans xl:hidden"
                  />
                </td>
                <td className="hidden px-3 py-3 xl:table-cell xl:px-5">
                  <MassStatusBadge status={mass.status} />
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
                    : getSongsCountLabel(
                        mass.ready_parts_count ?? 0,
                        mass.parts_count,
                      )}
                </td>
                <td className="px-3 py-3 xl:px-5">
                  <div className="relative z-10 flex items-center gap-2">
                    <Button
                      asChild
                      variant="outline"
                      className="h-11 rounded-xl px-3 text-base font-semibold text-link xl:px-4"
                    >
                      <Link
                        to={getMassEditPath(mass.uuid)}
                        aria-label={`Modifier ${name}`}
                      >
                        Modifier
                      </Link>
                    </Button>
                    <DuplicateMassButton
                      name={name}
                      variant="outline"
                      onClick={() => onDuplicate(mass)}
                    />
                  </div>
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
// La fenêtre « Dupliquer la messe » (KAN-24) garde sa messe après la
// fermeture : son contenu reste affiché pendant l'animation.
export function MassesList({ masses }: MassesListProps) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const [duplicate, setDuplicate] = useState<{ mass: Mass; open: boolean } | null>(
    null,
  );
  const onDuplicate = (mass: Mass) => setDuplicate({ mass, open: true });

  return (
    <>
      {isWeb ? (
        <MassesTable masses={masses} onDuplicate={onDuplicate} />
      ) : (
        <MassCards masses={masses} onDuplicate={onDuplicate} />
      )}
      <DuplicateMassDialog
        source={duplicate?.mass ?? null}
        open={duplicate?.open ?? false}
        onClose={() =>
          setDuplicate((current) => current && { ...current, open: false })
        }
      />
    </>
  );
}
