import logo from '@/assets/brand/logo-cff.png';

import type { PublicMass } from '../types';
import { formatMassDateTime } from '../utils';
import { CycleBadge } from './cycle-badge';
import { SeasonBadge } from './season-badge';

// Marque de la chorale, en tête des pages publiques : logo au-dessus du nom
// sous `lg`, à sa gauche dès `lg` (maquettes 06-Programme-public). Le logo est
// décoratif : le nom le suit.
export function PublicBrand() {
  return (
    <div className="flex flex-col items-center gap-1 lg:flex-row lg:justify-center lg:gap-5">
      <img
        src={logo}
        alt=""
        width={543}
        height={487}
        className="h-auto w-18 lg:w-16"
      />
      <p className="font-heading text-[17px] font-semibold tracking-wide text-link lg:text-[22.5px]">
        Chorale Francophone Faravohitra
      </p>
    </div>
  );
}

// En-tête du programme public : la marque, la date complète et l'heure
// (« Dimanche 29 novembre 2026 à 10 h », KAN-106), le nom de la messe et les
// badges du temps et du cycle.
export function PublicMassHeader({ mass }: { mass: PublicMass }) {
  return (
    <header className="text-center">
      <PublicBrand />
      <p className="mt-4 text-base font-semibold text-muted-foreground lg:mt-7.5">
        {formatMassDateTime(mass.date, mass.time)}
      </p>
      <h1 className="mt-1 text-[34px] leading-tight wrap-anywhere lining-nums lg:mt-3 lg:text-[52px] lg:leading-[1.15]">
        {mass.liturgical_name ?? 'Messe'}
      </h1>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
        <SeasonBadge season={mass.liturgical_season} />
        {mass.prayer_cycle ? <CycleBadge cycle={mass.prayer_cycle} /> : null}
      </div>
    </header>
  );
}
