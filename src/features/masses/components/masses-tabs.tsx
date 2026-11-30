import { SegmentedControl } from '@/components/common/segmented-control';

import type { MassPeriod } from '../types';

const PERIODS = [
  { value: 'upcoming', label: 'À venir' },
  { value: 'past', label: 'Passées' },
] as const;

type MassesTabsProps = {
  value: MassPeriod;
  onChange: (value: MassPeriod) => void;
  className?: string;
};

// Onglets « À venir » et « Passées » (maquettes 01-Liste-messes) : deux
// segments qui se partagent la largeur en mobile ; dès `lg`, segments à la
// largeur de leur libellé, à gauche de la barre.
export function MassesTabs({ value, onChange, className }: MassesTabsProps) {
  return (
    <SegmentedControl
      name="mass-period"
      legend="Messes à afficher"
      options={PERIODS}
      value={value}
      onChange={onChange}
      className={className}
      itemClassName="lg:flex-none lg:px-3"
    />
  );
}
